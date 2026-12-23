import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { FeatureGate } from '../licensing/featureGate';

export async function installProTools(context: vscode.ExtensionContext, featureGate: FeatureGate) {
  if (!featureGate.requireFeature('knowledge-manager')) {
    return;
  }

  const folders = vscode.workspace.workspaceFolders;
  if (!folders) {
    vscode.window.showErrorMessage('E2E-SA: No workspace folder open.');
    return;
  }

  const root = folders[0].uri.fsPath;
  const resources = path.join(context.extensionPath, 'src', 'resources');

  // Self-sufficiency check: is the workspace scaffolded?
  const constitutionPath = path.join(root, 'constitution.md');
  if (!fs.existsSync(constitutionPath)) {
    const choice = await vscode.window.showWarningMessage(
      'E2E-SA: This workspace has not been scaffolded yet (constitution.md not found). Pro tools expect the free-tier scaffold to exist.',
      'Run Scaffold Project first',
      'Install Pro tools anyway',
      'Cancel'
    );

    if (choice === 'Run Scaffold Project first') {
      await vscode.commands.executeCommand('e2e-sa.scaffoldProject');
      vscode.window.showInformationMessage(
        'E2E-SA: scripts copied. Run setup.ps1 to complete the scaffold, then re-run "E2E-SA: Install Pro Tools".'
      );
      return;
    }

    if (choice !== 'Install Pro tools anyway') {
      return;
    }
  }

  const copied: string[] = [];

  // 1. Knowledge Manager agent
  const agentsDir = path.join(root, '.github', 'agents');
  fs.mkdirSync(agentsDir, { recursive: true });
  const kmSource = path.join(resources, 'config', 'knowledge-manager.agent.md');
  if (fs.existsSync(kmSource)) {
    fs.copyFileSync(kmSource, path.join(agentsDir, 'knowledge-manager.agent.md'));
    copied.push('Knowledge Manager agent');
  }

  // 2. Contract Diff script
  const scriptsDir = path.join(root, 'scripts');
  fs.mkdirSync(scriptsDir, { recursive: true });
  const cdSource = path.join(resources, 'scripts', 'check-contract-diff.sh');
  if (fs.existsSync(cdSource)) {
    fs.copyFileSync(cdSource, path.join(scriptsDir, 'check-contract-diff.sh'));
    copied.push('Contract diff script');
  }

  // 3. Contract Diff CI workflow
  const workflowsDir = path.join(root, '.github', 'workflows');
  fs.mkdirSync(workflowsDir, { recursive: true });
  const cwSource = path.join(resources, 'config', 'contract-diff-workflow.yml');
  if (fs.existsSync(cwSource)) {
    fs.copyFileSync(cwSource, path.join(workflowsDir, 'contract-diff.yml'));
    copied.push('Contract diff workflow');
  }

  // 4. Slice Registry template (only if slices.json does not already exist)
  const registryTarget = path.join(root, 'slices.json');
  const registrySource = path.join(resources, 'templates', 'slices.json');
  if (!fs.existsSync(registryTarget) && fs.existsSync(registrySource)) {
    fs.copyFileSync(registrySource, registryTarget);
    copied.push('Slice registry template');
  }

  // 5. Dashboard generator script
  const dashboardSource = path.join(resources, 'scripts', 'generate-dashboard.sh');
  if (fs.existsSync(dashboardSource)) {
    fs.copyFileSync(dashboardSource, path.join(scriptsDir, 'generate-dashboard.sh'));
    copied.push('Dashboard generator');
  }

  // 6. ADR verification analyzers
  const verificationSource = path.join(resources, 'config', 'adr-verification.md');
  if (fs.existsSync(verificationSource)) {
    fs.copyFileSync(verificationSource, path.join(root, '.github', 'ADR_VERIFICATION.md'));
    copied.push('ADR verification guide');
  }

  const eslintRuleSource = path.join(resources, 'config', 'eslint-rule-no-plain-state.js');
  if (fs.existsSync(eslintRuleSource)) {
    fs.copyFileSync(eslintRuleSource, path.join(scriptsDir, 'eslint-rule-no-plain-state.js'));
    copied.push('ESLint rule');
  }

  const roslynSource = path.join(resources, 'config', 'roslyn-analyzer-controller-dbcontext.cs');
  if (fs.existsSync(roslynSource)) {
    fs.copyFileSync(roslynSource, path.join(scriptsDir, 'roslyn-analyzer-controller-dbcontext.cs'));
    copied.push('Roslyn analyzer');
  }

  if (copied.length > 0) {
    vscode.window.showInformationMessage(`E2E-SA: Pro tools installed (${copied.join(', ')}).`);
  } else {
    vscode.window.showInformationMessage('E2E-SA: Pro license active, but no Pro resources were found.');
  }
}