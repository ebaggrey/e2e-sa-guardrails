export interface LicenseStatus {
  valid: boolean;
  tier: 'free' | 'pro' | 'enterprise';
}

export async function validateLicense(key: string): Promise<LicenseStatus> {
 if (!key) {
  return { valid: false, tier: 'free' };
}
  return { valid: false, tier: 'free' };
}