<#
.SYNOPSIS
  Adds the E2E-SA resources to an existing VS Code extension scaffold.
.DESCRIPTION
  Assumes 'yo code' has already run. Adds the E2E-SA folders and files:
  - src/commands/
  - src/licensing/
  - src/resources/
  - .github/ (workflows, agents, PR template)
  Does not overwrite existing files unless -Force is specified.
.PARAMETER Root
  Target folder. Defaults to current directory.
.PARAMETER Force
  Overwrite existing files.
.PARAMETER SourceE2E
  Optional path to an existing E2E-SA project. If provided, copies the real
  markdown.json, setup.ps1, and check-e2e-sa.sh instead of writing placeholders.
#>
[CmdletBinding()]
param(
  [string]$Root = ".",
  [switch]$Force,
  [string]$SourceE2E = ""
)

$ErrorActionPreference = "Stop"

# ---------- helpers ----------
function Ensure-Dir([string]$Path) {
  if (-not (Test-Path $Path)) {
    New-Item -ItemType Directory -Path $Path -Force | Out-Null
    Write-Host "  created dir: $Path" -ForegroundColor Green
  }
}

function Write-File([string]$Path, [string]$Content) {
  $dir = Split-Path -Parent $Path
  if ($dir) { Ensure-Dir $dir }
  if ((Test-Path $Path) -and -not $Force) {
    Write-Host "  skip (exists): $Path" -ForegroundColor DarkGray
    return
  }
  $Utf8NoBom = New-Object System.Text.UTF8Encoding $False
  $targetDir = if ($dir) { $dir } else { "." }
  $fullDir = (Resolve-Path -Path $targetDir).Path
  $fullPath = Join-Path $fullDir (Split-Path -Leaf $Path)
  [System.IO.File]::WriteAllText($fullPath, $Content, $Utf8NoBom)
  Write-Host "  wrote: $Path" -ForegroundColor Green
}

function Copy-Resource([string]$SourcePath, [string]$TargetPath) {
  if (-not (Test-Path $SourcePath)) {
    Write-Host "  source not found: $SourcePath" -ForegroundColor DarkYellow
    return $false
  }
  $dir = Split-Path -Parent $TargetPath
  if ($dir) { Ensure-Dir $dir }
  if ((Test-Path $TargetPath) -and -not $Force) {
    Write-Host "  skip (exists): $TargetPath" -ForegroundColor DarkGray
    return $true
  }
  Copy-Item -Path $SourcePath -Destination $TargetPath -Force
  Write-Host "  copied: $TargetPath" -ForegroundColor Green
  return $true
}

$Root = (Resolve-Path $Root).Path
Write-Host "Adding E2E-SA resources to: $Root" -ForegroundColor Cyan

# ---------- 0. preflight ----------
if (-not (Test-Path (Join-Path $Root "package.json"))) {
  Write-Warning "package.json not found. Run 'yo code' first to scaffold the extension."
}

$hasSource = $false
if ($SourceE2E -and (Test-Path $SourceE2E)) {
  $hasSource = $true
  Write-Host "Using real E2E-SA resources from: $SourceE2E" -ForegroundColor Cyan
} elseif ($SourceE2E) {
  Write-Warning "SourceE2E path not found: $SourceE2E. Placeholders will be used."
}

# ---------- 1. Folders ----------
Write-Host "`n[1/4] Creating E2E-SA folders..." -ForegroundColor Yellow
$dirs = @(
  ".github",
  ".github/workflows",
  ".github/agents",
  ".github/ISSUE_TEMPLATE",
  "src/commands",
  "src/licensing",
  "src/resources",
  "src/resources/snippets",
  "src/resources/scripts",
  "src/resources/templates",
  "src/resources/config"
)
foreach ($d in $dirs) { Ensure-Dir (Join-Path $Root $d) }

# ---------- 2. Commands & Licensing ----------
Write-Host "`n[2/4] Creating commands and licensing..." -ForegroundColor Yellow

$t = @'
import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

export async function scaffoldProject(context: vscode.ExtensionContext) {
  const folders = vscode.workspace.workspaceFolders;
  if (!folders) {
    vscode.window.showErrorMessage('E2E-SA: No workspace folder open.');
    return;
  }
  const root = folders[0].uri.fsPath;
  const resources = path.join(context.extensionPath, 'src', 'resources');
  const scriptsDir = path.join(root, 'scripts');
  fs.mkdirSync(scriptsDir, { recursive: true });
  fs.copyFileSync(path.join(resources, 'scripts', 'setup.ps1'), path.join(scriptsDir, 'setup.ps1'));
  fs.copyFileSync(path.join(resources, 'scripts', 'check-e2e-sa.sh'), path.join(scriptsDir, 'check-e2e-sa.sh'));
  vscode.window.showInformationMessage('E2E-SA: scripts copied. Run setup.ps1 to scaffold.');
}
'@
Write-File (Join-Path $Root "src/commands/scaffoldProject.ts") $t

$t = @'
import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

export async function initConstitution(context: vscode.ExtensionContext) {
  const folders = vscode.workspace.workspaceFolders;
  if (!folders) {
    vscode.window.showErrorMessage('E2E-SA: No workspace folder open.');
    return;
  }
  const root = folders[0].uri.fsPath;
  const target = path.join(root, 'constitution.md');
  if (fs.existsSync(target)) {
    const overwrite = await vscode.window.showWarningMessage(
      'constitution.md already exists. Overwrite?', 'Yes', 'No');
    if (overwrite !== 'Yes') return;
  }
  fs.copyFileSync(
    path.join(context.extensionPath, 'src', 'resources', 'templates', 'constitution.md'),
    target);
  vscode.window.showInformationMessage('E2E-SA: constitution.md initialized.');
}
'@
Write-File (Join-Path $Root "src/commands/initConstitution.ts") $t

$t = @'
import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

export async function showVersion() {
  const folders = vscode.workspace.workspaceFolders;
  if (!folders) {
    vscode.window.showErrorMessage('E2E-SA: No workspace folder open.');
    return;
  }
  const constitutionPath = path.join(folders[0].uri.fsPath, 'constitution.md');
  if (!fs.existsSync(constitutionPath)) {
    vscode.window.showWarningMessage('E2E-SA: constitution.md not found.');
    return;
  }
  const firstLine = fs.readFileSync(constitutionPath, 'utf8').split('\n')[0];
  const match = firstLine.match(/# Constitution (v\d+)/);
  if (match) {
    vscode.window.showInformationMessage(`E2E-SA: Constitution ${match[1]}`);
  } else {
    vscode.window.showWarningMessage('E2E-SA: Constitution header is malformed.');
  }
}
'@
Write-File (Join-Path $Root "src/commands/showVersion.ts") $t

$t = @'
export interface LicenseStatus {
  valid: boolean;
  tier: 'free' | 'pro' | 'enterprise';
}

export async function validateLicense(key: string): Promise<LicenseStatus> {
  if (!key) return { valid: false, tier: 'free' };
  return { valid: false, tier: 'free' };
}
'@
Write-File (Join-Path $Root "src/licensing/licenseValidator.ts") $t

# ---------- 3. Resources ----------
Write-Host "`n[3/4] Creating resources..." -ForegroundColor Yellow

$t = @'
# Constitution v1 - 2026-01-01 - slices 0-0

<!--
E2E-SA SLICE COMPRESSION - SOURCE OF TRUTH
Header must match: ^# Constitution v\d+ - \d{4}-\d{2}-\d{2} - slices \d+-\d+
Body <=15 rules. Imperative bullets. Never weaken a rule. Flag conflicts.
-->

- Structure: Separate Frontend (src/web) and Backend (src/api).
- Frontend: Use Angular Standalone Components, Signals, and new Control Flow (@if, @for).
- Frontend: Manage state via Signals + RxJS. Do not use NgRx.
- Frontend: Use HTTP Interceptors to attach JWT to all outgoing API requests.
- Backend: Use ASP.NET Web API with FluentValidation.
- Backend: Use Repository Pattern over EF Core.
- Backend: All list endpoints must implement stable pagination.
- Backend: Never block API requests with external calls. Use BackgroundServices + Outbox.
- Security: Secrets must be loaded via Environment variables, never appsettings.
- Middleware: Implement global Exception Handling (ProblemDetails) and Serilog logging.
- Middleware: Enforce JWT Authentication/Authorization and strict CORS policies.
- Testing: Enforce .NET xUnit + Moq for backend tests; standard Angular specs for frontend.
'@
Write-File (Join-Path $Root "src/resources/templates/constitution.md") $t

$t = @'
# CONTRACT - Slice 00: [Feature Name]

**Status:** Draft

## Endpoints
- METHOD /api/[resource]
  - Request: { ... }
  - Response 200: { ... }
  - Errors: ProblemDetails

## DTOs
[Define the request and response shapes]

## Database
[Define the entities]

## Error shape
RFC 7807 ProblemDetails + correlationId.
'@
Write-File (Join-Path $Root "src/resources/templates/contract.md") $t

$t = @'
# ADR-0000: [Title]

## Status
Proposed

## Context
[Why this decision was needed]

## Decision
[The decision]

## Consequences
[The impact]
'@
Write-File (Join-Path $Root "src/resources/templates/adr.md") $t

$t = @'
# GitHub Copilot Instructions

**CRITICAL RULE:** Before generating any code, you MUST read and strictly adhere to the rules defined in `constitution.md`.

If a user asks for code that violates the constitution, refuse and explain which constitutional rule is being broken.
'@
Write-File (Join-Path $Root "src/resources/config/copilot-instructions.md") $t

$snippetsTarget = Join-Path $Root "src/resources/snippets/markdown.json"
$setupTarget    = Join-Path $Root "src/resources/scripts/setup.ps1"
$checkTarget    = Join-Path $Root "src/resources/scripts/check-e2e-sa.sh"

if ($hasSource) {
  $snippetsSource = Join-Path $SourceE2E ".vscode/snippets/markdown.json"
  $setupSource    = Join-Path $SourceE2E "setup.ps1"
  $checkSource    = Join-Path $SourceE2E "scripts/check-e2e-sa.sh"

  if (-not (Copy-Resource $snippetsSource $snippetsTarget)) {
    Write-File $snippetsTarget '{ "_meta": { "version": "1.0.0", "source": "docs/prompts/" } }'
  }
  if (-not (Copy-Resource $setupSource $setupTarget)) {
    Write-File $setupTarget "# Placeholder for the E2E-SA setup script"
  }
  if (-not (Copy-Resource $checkSource $checkTarget)) {
    Write-File $checkTarget "#!/usr/bin/env bash`necho 'Placeholder for check-e2e-sa.sh'"
  }
} else {
  $t = @'
{
  "_meta": { "version": "1.0.0", "source": "docs/prompts/" },
  "E2E-SA Scope": {
    "prefix": "e2e-scope",
    "body": [
      "Act as an End-to-End Slice Architecture (E2E-SA) Lead.",
      "Project: ${1:Project Name}.",
      "",
      "# PROJECT CONSTITUTION (MUST FOLLOW)",
      "${2:[PASTE CONSTITUTION.MD HERE]}",
      "",
      "# CURRENT TASK: SCOPE (Slice ${3:1} - ${4:Feature Name})",
      "Define the boundaries, validation rules, and edge cases for this feature ONLY.",
      "Constraint: Keep it under 40 lines. Do not write code. Output in Markdown."
    ],
    "description": "E2E-SA Phase 1: Scope (Use Fast Model)"
  }
}
'@
  Write-File $snippetsTarget $t
  Write-File $setupTarget "# Placeholder for the E2E-SA setup script. Replace with the full setup.ps1."
  Write-File $checkTarget "#!/usr/bin/env bash`necho 'Placeholder for check-e2e-sa.sh'"
}

# ---------- 4. GitHub artifacts ----------
Write-Host "`n[4/4] Creating GitHub artifacts..." -ForegroundColor Yellow

$t = @'
## E2E-SA Slice Information

**Slice ID:** [e.g., TASK-001]
**Slice Title:** [e.g., Create Task with AI Documentation]
**Loop Phase:** [Scope / Contract / Test / Execute / Validate / Institutionalize]

## AI Prompt Used

[Paste the exact prompt here]

## Validation Findings Addressed

| Severity | Issue | Resolution |
|---|---|---|
| | | |

## Checklist

- [ ] Contract matches implementation
- [ ] Tests derive from contract
- [ ] Constitution rules followed
- [ ] Security scans clean
- [ ] Performance budget respected
- [ ] ADR generated if needed
- [ ] Slice registry updated
'@
Write-File (Join-Path $Root ".github/pull_request_template.md") $t

$t = @'
---
name: Knowledge Manager
description: E2E-SA Knowledge Manager for Slice Compression
tools: ['read', 'edit']
---

You are an E2E-SA Knowledge Manager. Your sole responsibility is to maintain `constitution.md`.

When the Director commands you to "compress", execute:
1. Read the latest file in the `docs/adr/` folder.
2. Read the current `constitution.md`.
3. Merge them according to the E2E-SA compression rules:
   - Remove redundancies.
   - Generalize specific rules without weakening them.
   - Keep the total line count under 15 lines.
   - Use imperative bullet points.
4. Write the updated content directly into `constitution.md` using your file edit tool.
5. Output the new constitution in the chat so the Director can review it.

Do not write application code. Only compress knowledge.
'@
Write-File (Join-Path $Root ".github/agents/knowledge-manager.agent.md") $t

$t = @'
name: CI
on: [push, pull_request]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run compile
'@
Write-File (Join-Path $Root ".github/workflows/ci.yml") $t

$t = @'
Placeholder for the enterprise CI workflow. Replace with the full e2e-sa.yml in Phase 3.
'@
Write-File (Join-Path $Root ".github/workflows/ci-placeholder.txt") $t

# ---------- Done ----------
Write-Host "`nDone." -ForegroundColor Cyan
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "  1. Update package.json to register the commands and snippets."
Write-Host "  2. Replace placeholder resources with the real E2E-SA files."
Write-Host "  3. Run: npm install && npm run compile"
Write-Host "  4. Press F5 to launch the Extension Development Host."