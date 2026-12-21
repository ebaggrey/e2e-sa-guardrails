import * as vscode from 'vscode';
import * as crypto from 'crypto';
import * as os from 'os';
import { LicenseValidationRequest, LicenseValidationResponse, CachedLicense, LicenseTier } from './licenseContract';

const CACHE_KEY = 'e2e-sa.license.cache';
const VALID_TTL_MS = 24 * 60 * 60 * 1000;
const INVALID_TTL_MS = 60 * 60 * 1000;
const OFFLINE_GRACE_MS = 72 * 60 * 60 * 1000;
const API_URL = 'https://api.e2e-sa-guardrails.dev/v1/license/validate';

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
 
  //clean up
  private async callApi(key: string): Promise<LicenseValidationResponse> {
    const body: LicenseValidationRequest = {
      licenseKey: key,
      extensionVersion: this.context.extension.packageJSON.version,
      machineId: this.getMachineId(),
    };

    const controller = new AbortController();
    const timeout = new Promise<never>((_, reject) =>
      setTimeout(() => {
        controller.abort();
        reject(new Error('timeout'));
      }, 2000)
    );

    const request = fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    }).then(async (res) => {
      if (!res.ok) {
        return {
          valid: false,
          tier: 'free',
          reason: 'invalid_key',
        } as LicenseValidationResponse;
      }
      return (await res.json()) as LicenseValidationResponse;
    });

    try {
      return await Promise.race([request, timeout]);
    } catch {
      throw new Error('offline');
    }
  }
  



  async validate(key: string): Promise<LicenseValidationResponse> {
    if (!key) {
      return { valid: false, tier: 'free', reason: 'invalid_key' };
    }

    try {
      const result = await this.callApi(key);
      const now = Date.now();
      const ttl = result.valid ? VALID_TTL_MS : INVALID_TTL_MS;
      await this.setStoredCache({
        response: result,
        cachedAt: now,
        expiresAt: now + ttl,
      });
      return result;
    } catch {
      const cached = this.getStoredCache();
      if (cached && Date.now() - cached.cachedAt < OFFLINE_GRACE_MS) {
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
    if (cached.response.valid && Date.now() < cached.expiresAt) {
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