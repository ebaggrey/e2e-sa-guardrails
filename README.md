# E2E-SA Guardrails

**Use the AI model you already pay for. We give you the loops, the constitution, the contracts, and the CI guardrails that make it safe at enterprise scale.**

E2E-SA Guardrails is a free VS Code extension that packages End-to-End Slice Architecture (E2E-SA) for Angular and .NET teams. It provides the prompt snippets, the project scaffolder, the constitution status bar, and a Pro tier that bundles the Knowledge Manager agent, contract diffing, the slice registry dashboard, and ADR verification analyzers.

## Why E2E-SA?

AI coding assistants are fast at generating code. They are also fast at generating inconsistent, unverified, and architecturally drifting code. E2E-SA fixes that by treating the human as the **Director** and the AI as the **talent**, with six loops: Scope → Contract → Test → Execute → Validate → Institutionalize.

This extension is a thin layer of convenience around that methodology. It does not replace your AI model. Bring your own OpenAI, Azure OpenAI, or Gemini key. The extension gives you the loops, the constitution, the contracts, and the CI guardrails.

## Features

### Free Tier

- **8 Prompt Snippets** — `e2e-scope`, `e2e-contract`, `e2e-test`, `e2e-execute`, `e2e-validate`, `e2e-inst`, `e2e-ui`, and `e2e-stack`. Type a prefix in any Markdown file and press Tab to expand the full prompt with placeholders.
- **Scaffold Project** — copies a minimal `setup.ps1` and `check-e2e-sa.sh` into your workspace. Run `setup.ps1` to create the E2E-SA artifact folders, `constitution.md`, `slices.json`, and Copilot instructions.
- **Initialize Constitution** — writes the starter `constitution.md` template.
- **Constitution Status Bar** — shows the current constitution version (`E2E-SA v1`) in the status bar and updates when the file is saved.
- **Show Constitution Version** — displays the current version in a notification.

### Pro Tier ($9/month or $90/year)

- **Knowledge Manager Agent** — a custom Copilot agent that automates Slice Compression: reads the latest ADR, merges it into `constitution.md`, keeps it under 15 lines.
- **Contract Diff Script + CI Workflow** — detects breaking API changes in pull requests before they merge.
- **Slice Registry Template + Dashboard Generator** — tracks every slice, its ADRs, and its migrations; generates a visual HTML dashboard.
- **ADR Verification Analyzers** — a Roslyn analyzer (`E2ESA001`) that forbids `DbContext` in controllers, and an ESLint rule that enforces Signals for component state.

### Enterprise Tier ($49/seat/month, minimum 3 seats)

- Everything in Pro, plus the enterprise governance features: audit trail generator, SSO integration, policy controls, centralized billing, and enterprise CI/CD pipeline templates.

## Install

Search for **E2E-SA Guardrails** in the VS Code Extensions panel, or install from the Marketplace:

[E2E-SA Guardrails on the Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=e2e-sa.e2e-sa-guardrails)

## Quick Start

1. Open a workspace folder in VS Code.
2. Run `E2E-SA: Scaffold Project` from the Command Palette (`Ctrl+Shift+P`).
3. In the terminal, run:

   ```powershell
   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
   ./scripts/setup.ps1
   ```

4. Open any Markdown file and type `e2e-scope`, then press `Tab` (or `Ctrl+Space`) to expand the Scope prompt.
5. Paste the prompt into your AI chat of choice.

To upgrade to Pro:

1. Purchase a license at [Pricing](#pricing).
2. Run `E2E-SA: Enter License Key` and paste your key.
3. Run `E2E-SA: Install Pro Tools` to copy the Pro resources into your workspace.

## Pricing

| Tier | Price | Includes |
|---|---|---|
| **Free** | $0 | 8 prompt snippets, scaffolder, constitution status bar, init constitution |
| **Pro** | $9/month or $90/year | Knowledge Manager agent, Contract Diff, Slice Registry + Dashboard, ADR Verification analyzers |
| **Enterprise** | $49/seat/month (min 3 seats) | Everything in Pro, plus audit trail, SSO, policy controls, centralized billing |

Checkout links coming soon. Contact [aggreyeb@gmail.com](mailto:aggreyeb@gmail.com) to purchase.

## Commands

| Command | Description | Tier |
|---|---|---|
| `E2E-SA: Scaffold Project` | Copies `setup.ps1` and `check-e2e-sa.sh` into the workspace | Free |
| `E2E-SA: Initialize Constitution` | Creates `constitution.md` from the starter template | Free |
| `E2E-SA: Show Constitution Version` | Reads and displays the constitution version | Free |
| `E2E-SA: Enter License Key` | Prompts for and validates a Pro or Enterprise license key | Free |
| `E2E-SA: Install Pro Tools` | Copies the bundled Pro resources into the workspace | Pro / Enterprise |
| `E2E-SA: Clear License Cache` | Clears the local license cache (debug/support) | Free |

## Snippets

All snippets are available in Markdown files:

| Prefix | Description |
|---|---|
| `e2e-scope` | Phase 1: Scope (use fast model) |
| `e2e-contract` | Phase 2: Contract (use fast model) |
| `e2e-test` | Phase 3: Generate Tests (use reasoning model) |
| `e2e-execute` | Phase 4: Execute (use reasoning model) |
| `e2e-validate` | Phase 5: Validate (use reasoning model) |
| `e2e-inst` | Phase 6: Institutionalize (use fast model) |
| `e2e-ui` | UI-to-Text translation for mockups |
| `e2e-stack` | Layer Architecture stack rules |

## The Book Series

E2E-SA Guardrails is the companion tool to the **End-to-End Slice Architecture** book series:

- **Volume 1: The Director-Led Method** — the six manual loops
- **Volume 2: The Automation Playbook** — the ten automations
- **Volume 3: The Enterprise Governance Playbook** — CI/CD, security, and scale

Available on Amazon (Kindle Direct Publishing).

## Architecture

The extension is a thin VS Code client around three things:

- **A license gate** — validates the license key against a remote API, caches the response, and falls back to the free tier offline.
- **A resource library** — bundled snippets, scripts, templates, agents, and analyzers.
- **A command surface** — commands that copy the resources into the workspace when the license tier permits.

The extension does not run a hosted AI service. There is no token markup, no extra inference bill, and no data sent anywhere except the license validation endpoint.

### License Validation Transport

License validation runs the OS `curl` binary (`curl.exe` on Windows, `curl` on macOS/Linux) with `-4` to force IPv4. This avoids an IPv6 dual-stack hang observed on `*.workers.dev` from the Electron extension host on Windows, and ensures the OS certificate store and proxy settings are used. If `curl` is unavailable, the extension falls back to the last valid cached license (72-hour offline grace) or the free tier.

## Support

- **Issues:** [GitHub Issues](https://github.com/ebaggrey/e2e-sa-guardrails/issues)
- **Email:** [aggreyeb@gmail.com](mailto:aggreyeb@gmail.com)
- **Source code:** [GitHub Repository](https://github.com/ebaggrey/e2e-sa-guardrails)

## License

The extension is released under the [MIT License](LICENSE). The E2E-SA methodology and the book series are copyright © 2026 Eb Aggrey. The extension and its bundled resources are operated by **MEA SYSTEMS INC.**

## About

**MEA SYSTEMS INC.** builds developer tooling for AI-assisted software development. E2E-SA Guardrails is our flagship extension for the Angular and .NET ecosystem.

---

*Operated by MEA SYSTEMS INC. · Copyright © 2026 Eb Aggrey. All rights reserved.*