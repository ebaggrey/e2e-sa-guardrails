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