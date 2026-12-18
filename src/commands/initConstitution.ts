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
    if (overwrite !== 'Yes') {
      return;
    }
  }
  fs.copyFileSync(
    path.join(context.extensionPath, 'src', 'resources', 'templates', 'constitution.md'),
    target);
  vscode.window.showInformationMessage('E2E-SA: constitution.md initialized.');
  await vscode.commands.executeCommand('e2e-sa.refreshStatusBar');
}