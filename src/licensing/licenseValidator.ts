import * as vscode from 'vscode';
import * as crypto from 'crypto';
import * as os from 'os';
import { execFile } from 'child_process';
import {
  LicenseValidationRequest,
  LicenseValidationResponse,
  CachedLicense,
  LicenseTier,
} from './licenseContract';

const CACHE_KEY = 'e2e-sa.license.cache';
const VALID_TTL_MS = 24 * 60 * 60 * 1000;
const INVALID_TTL_MS = 60 * 60 * 1000;
const OFFLINE_GRACE_MS = 72 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 15_000;
const API_URL = 'https://e2e-sa-license.ebaggrey.workers.dev/v1/license/validate';

interface HttpCallResult {
  status: number;
  body: string;
}

export class LicenseService {
  constructor(private readonly context: vscode.ExtensionContext) {}

  private getMachineId(): string {
    const raw = `${os.hostname()}|${os.platform()}|${os.arch()}`;
    return crypto.createHash('sha256').update(raw).digest('hex').slice(0, 16);
  }

  private getStoredCache(): CachedLicense | undefined {
    return this.context.globalState.get<CachedLicense>(CACHE_KEY);
  }

  private async setStoredCache(cache: CachedLicense): Promise<void> {
    await this.context.globalState.update(CACHE_KEY, cache);
  }

  private isWithinOfflineGrace(cached: CachedLicense, now: number): boolean {
    if (!cached.response.valid || now - cached.cachedAt >= OFFLINE_GRACE_MS) {
      return false;
    }

    if (cached.response.expiresAt) {
      const licenseExpiry = Date.parse(cached.response.expiresAt);
      if (!Number.isNaN(licenseExpiry) && now >= licenseExpiry) {
        return false;
      }
    }

    return true;
  }

  private sendViaCurl(url: string, body: string): Promise<HttpCallResult> {
    return new Promise((resolve, reject) => {
      const curlBin = process.platform === 'win32' ? 'curl.exe' : 'curl';
      const marker = '\n__HTTP_STATUS__:';

      const child = execFile(
        curlBin,
        [
          '-4',
          '-sS',
          '--max-time',
          String(Math.ceil(REQUEST_TIMEOUT_MS / 1000)),
          '-X',
          'POST',
          url,
          '-H',
          'Content-Type: application/json',
          '-H',
          'Accept: application/json',
          '-H',
          'User-Agent: E2E-SA-Guardrails-VSCode',
          '--data-binary',
          '@-',
          '-w',
          `${marker}%{http_code}`,
        ],
        { timeout: REQUEST_TIMEOUT_MS + 1000 },
        (err, stdout, stderr) => {
          if (err) {
            reject(new Error(`curl failed: ${stderr || err.message}`));
            return;
          }

          const idx = stdout.lastIndexOf(marker);
          if (idx === -1) {
            reject(new Error('Unexpected response format from curl'));
            return;
          }

          const responseBody = stdout.slice(0, idx);
          const status = Number(stdout.slice(idx + marker.length).trim());
          resolve({ status, body: responseBody });
        }
      );

      child.stdin?.write(body);
      child.stdin?.end();
    });
  }

  private async callApi(key: string): Promise<LicenseValidationResponse> {
    const payload: LicenseValidationRequest = {
      licenseKey: key,
      extensionVersion: this.context.extension.packageJSON.version,
      machineId: this.getMachineId(),
    };

    const { status, body: data } = await this.sendViaCurl(
      API_URL,
      JSON.stringify(payload)
    );

    if (status >= 200 && status < 300) {
      try {
        return JSON.parse(data) as LicenseValidationResponse;
      } catch {
        throw new Error('Invalid JSON response from license server');
      }
    }

    if (status === 400 || status === 401 || status === 403 || status === 404) {
      try {
        const parsed = JSON.parse(data) as Partial<LicenseValidationResponse>;
        return {
          valid: false,
          tier: 'free',
          reason: parsed.reason ?? 'invalid_key',
        };
      } catch {
        return { valid: false, tier: 'free', reason: 'invalid_key' };
      }
    }

    throw new Error(`Server error HTTP ${status}`);
  }

  async validate(key: string, forceRefresh = false): Promise<LicenseValidationResponse> {
    if (!key) {
      return { valid: false, tier: 'free', reason: 'invalid_key' };
    }

    const now = Date.now();
    const cached = this.getStoredCache();

    // 1. Return fresh cache if within TTL (24h valid / 1h invalid)
    if (!forceRefresh && cached && now < cached.expiresAt) {
      return cached.response;
    }

    // 2. Call API and update cache
    try {
      const result = await this.callApi(key);
      const ttl = result.valid ? VALID_TTL_MS : INVALID_TTL_MS;
      await this.setStoredCache({
        response: result,
        cachedAt: now,
        expiresAt: now + ttl,
      });
      return result;
    } catch {
      // 3. Offline grace: honor previously valid license within 72h window
      if (cached && this.isWithinOfflineGrace(cached, now)) {
        return cached.response;
      }

      return { valid: false, tier: 'free', reason: 'invalid_key' };
    }
  }

  getCurrentTier(): LicenseTier {
    const cached = this.getStoredCache();
    if (!cached) {
      return 'free';
    }

    const now = Date.now();

    if (cached.response.valid && now < cached.expiresAt) {
      return cached.response.tier;
    }

    if (this.isWithinOfflineGrace(cached, now)) {
      return cached.response.tier;
    }

    return 'free';
  }

  getCachedResponse(): LicenseValidationResponse | undefined {
    return this.getStoredCache()?.response;
  }

  async clearCache(): Promise<void> {
    await this.context.globalState.update(CACHE_KEY, undefined);
  }
}
