
export type LicenseTier = 'free' | 'pro' | 'enterprise';

export type InvalidReason = 'invalid_key' | 'expired' | 'revoked' | 'machine_mismatch';

export interface LicenseValidationRequest {
  licenseKey: string;
  extensionVersion: string;
  machineId: string;
}

export interface LicenseValidationResponse {
  valid: boolean;
  tier: LicenseTier;
  expiresAt?: string;
  issuedTo?: string;
  features?: string[];
  reason?: InvalidReason;
}

export interface CachedLicense {
  response: LicenseValidationResponse;
  cachedAt: number;
  expiresAt: number;
}