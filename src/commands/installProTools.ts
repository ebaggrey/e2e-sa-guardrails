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

  // Copy the Pro assets (placeholder paths for now — will be populated in later steps)
  const proAgentsDir = path.join(root, '.github', 'agents');
  fs.mkdirSync(proAgentsDir, { recursive: true });

  const kmSource = path.join(resources, 'config', 'knowledge-manager.agent.md');
  const kmTarget = path.join(proAgentsDir, 'knowledge-manager.agent.md');

  if (fs.existsSync(kmSource)) {
    fs.copyFileSync(kmSource, kmTarget);
    vscode.window.showInformationMessage('E2E-SA: Pro tools installed (Knowledge Manager agent).');
  } else {
    vscode.window.showInformationMessage('E2E-SA: Pro license active. Pro tools will be installed in a later step.');
  }
}