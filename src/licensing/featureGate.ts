import * as vscode from 'vscode';
import { LicenseService } from './licenseValidator';
import { LicenseTier } from './licenseContract';

const FEATURE_TIERS: Record<string, LicenseTier> = {
  'knowledge-manager': 'pro',
  'contract-diff': 'pro',
  'slice-registry': 'pro',
  'adr-analyzers': 'pro',
  'audit-trail': 'enterprise',
  'sso': 'enterprise',
};

const TIER_RANK: Record<LicenseTier, number> = {
  free: 0,
  pro: 1,
  enterprise: 2,
};

export class FeatureGate {
  constructor(private readonly licenseService: LicenseService) {}

  isEnabled(feature: string): boolean {
    const requiredTier = FEATURE_TIERS[feature] ?? 'pro';
    const currentTier = this.licenseService.getCurrentTier();
    return TIER_RANK[currentTier] >= TIER_RANK[requiredTier];
  }

  requireFeature(feature: string): boolean {
    if (this.isEnabled(feature)) {
      return true;
    }
    vscode.window.showWarningMessage(
      `E2E-SA: "${feature}" requires a Pro or Enterprise license. Run "E2E-SA: Enter License Key" to activate.`
    );
    return false;
  }
}