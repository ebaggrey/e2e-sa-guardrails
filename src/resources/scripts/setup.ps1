# Placeholder for the E2E-SA setup script. Replace with the full setup.ps1.
<#
.SYNOPSIS
  Minimal E2E-SA Guardrails scaffold for a workspace.
.DESCRIPTION
  Creates the core E2E-SA folders, constitution.md, and slices.json if they do not exist.
  This is the minimal bootstrap copied by the E2E-SA Guardrails VS Code extension.
  Run the full setup.ps1 from the book for the complete Angular + .NET solution.
#>
[CmdletBinding()]
param(
  [string]$Root = "."
)

$ErrorActionPreference = "Stop"

function Ensure-Dir([string]$Path) {
  if (-not (Test-Path $Path)) {
    New-Item -ItemType Directory -Path $Path -Force | Out-Null
    Write-Host "  created dir: $Path" -ForegroundColor Green
  }
}

function Write-File([string]$Path, [string]$Content) {
  $dir = Split-Path -Parent $Path
  if ($dir) { Ensure-Dir $dir }
  if (Test-Path $Path) {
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

$Root = (Resolve-Path $Root).Path
Write-Host "Scaffolding minimal E2E-SA workspace in: $Root" -ForegroundColor Cyan

# 1. Artifact folders
$dirs = @(
  "docs/contracts",
  "docs/slices",
  "docs/adr",
  "docs/adr/archive",
  "docs/prompts",
  "docs/patterns",
  "docs/lessons",
  "docs/metrics",
  ".github",
  ".github/workflows",
  ".github/agents"
)
foreach ($d in $dirs) { Ensure-Dir (Join-Path $Root $d) }

# 2. Constitution
$today = (Get-Date).ToString("yyyy-MM-dd")
$constitution = @"
# Constitution v1 - $today - slices 0-0

<!--
E2E-SA SLICE COMPRESSION - SOURCE OF TRUTH
Header must match: ^# Constitution v\d+ - \d{4}-\d{2}-\d{2} - slices \d+-\d+$
Body <=15 rules. Imperative bullets. Never weaken a rule. Flag conflicts.
Raw ADRs archived in docs/adr/archive/ - never deleted.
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
"@
Write-File (Join-Path $Root "constitution.md") $constitution

# 3. Slice registry
$slices = @"
{
  "version": "1.0.0",
  "slices": []
}
"@
Write-File (Join-Path $Root "slices.json") $slices

# 4. Copilot instructions
$copilot = @"
# GitHub Copilot Instructions

**CRITICAL RULE:** Before generating any code, you MUST read and strictly adhere to the rules defined in \`constitution.md\`.

If a user asks for code that violates the constitution, refuse and explain which constitutional rule is being broken.
"@
Write-File (Join-Path $Root ".github/copilot-instructions.md") $copilot

# 5. Knowledge Manager agent
$km = @"
---
name: Knowledge Manager
description: E2E-SA Knowledge Manager for Slice Compression
tools: ['read', 'edit']
---

You are an E2E-SA Knowledge Manager. Your sole responsibility is to maintain \`constitution.md\`.

When the Director commands you to "compress":
1. Read the latest file in \`docs/adr/\`.
2. Read the current \`constitution.md\`.
3. Merge according to the E2E-SA compression rules:
   - Remove redundancies.
   - Generalize without weakening.
   - Keep under 15 lines.
   - Imperative bullet points.
4. Write the updated content to \`constitution.md\`.
5. Output the new constitution for review.

Do not write application code. Only compress knowledge.
"@
Write-File (Join-Path $Root ".github/agents/knowledge-manager.agent.md") $km

Write-Host "`nMinimal E2E-SA workspace ready." -ForegroundColor Cyan
Write-Host "Next: replace this minimal setup with the full setup.ps1 from Volume 1/2 when you scaffold the Angular + .NET solution."