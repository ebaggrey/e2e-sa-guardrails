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