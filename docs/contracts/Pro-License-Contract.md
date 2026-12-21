# CONTRACT - Pro License Validation

**Status:** Locked

## Endpoint
POST https://api.e2e-sa-guardrails.dev/v1/license/validate

## Request

```json
{
  "licenseKey": "string (required, format: E2ESA-XXXX-XXXX-XXXX)",
  "extensionVersion": "string (required, semver)",
  "machineId": "string (required, opaque hash)"
}
```

## Response 200 (Valid)

```json
{
  "valid": true,
  "tier": "pro | enterprise",
  "expiresAt": "ISO 8601 UTC",
  "issuedTo": "string (optional, email or org)",
  "features": ["knowledge-manager", "contract-diff", "slice-registry", "adr-analyzers"]
}
```

## Response 200 (Invalid / Expired)

```json
{
  "valid": false,
  "tier": "free",
  "reason": "invalid_key | expired | revoked | machine_mismatch"
}
```

## Response 400 (Malformed request)
RFC 7807 ProblemDetails

## Response 429 (Rate limited)
RFC 7807 ProblemDetails + Retry-After header

## Response 503 (Service unavailable)
RFC 7807 ProblemDetails

## Caching Rules
- Valid response: cache 24 hours (local token)
- Invalid response: cache 1 hour
- Offline: use last valid cached token for up to 72 hours, then fall back to free tier
