
import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { scaffoldProject } from './commands/scaffoldProject';
import { initConstitution } from './commands/initConstitution';
import { showVersion } from './commands/showVersion';
import { LicenseService } from './licensing/licenseValidator';
import { enterLicense } from './commands/enterLicense';
import { installProTools } from './commands/installProTools';
import { FeatureGate } from './licensing/featureGate';


export function activate(context: vscode.ExtensionContext) {
  console.log('E2E-SA Guardrails extension activated.');

  const licenseService = new LicenseService(context);
  const featureGate = new FeatureGate(licenseService);

  const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
  statusBar.command = 'e2e-sa.showVersion';
  context.subscriptions.push(statusBar);

  const updateStatusBar = () => {
    const folders = vscode.workspace.workspaceFolders;
    if (!folders) {
      statusBar.hide();
      return;
    }
    const constitutionPath = path.join(folders[0].uri.fsPath, 'constitution.md');
    if (fs.existsSync(constitutionPath)) {
      const firstLine = fs.readFileSync(constitutionPath, 'utf8').split('\n')[0];
      const match = firstLine.match(/# Constitution (v\d+)/);
      if (match) {
        statusBar.text = `$(shield) E2E-SA ${match[1]}`;
        statusBar.show();
        return;
      }
    }
    statusBar.text = `$(shield) E2E-SA`;
    statusBar.show();
  };

  updateStatusBar();

  vscode.workspace.onDidSaveTextDocument((doc) => {
    if (doc.fileName.endsWith('constitution.md')) {
      updateStatusBar();
    }
  });

  vscode.workspace.onDidChangeWorkspaceFolders(() => {
    updateStatusBar();
  });

  // Hidden refresh command so commands can trigger status bar update
  context.subscriptions.push(
    vscode.commands.registerCommand('e2e-sa.refreshStatusBar', () => updateStatusBar())
  );

  context.subscriptions.push(
     vscode.commands.registerCommand('e2e-sa.clearLicenseCache', async () => {
    await licenseService.clearCache();
    vscode.window.showInformationMessage('E2E-SA: license cache cleared.');
    }),
    vscode.commands.registerCommand('e2e-sa.scaffoldProject', () => scaffoldProject(context)),
    vscode.commands.registerCommand('e2e-sa.initConstitution', () => initConstitution(context)),
    vscode.commands.registerCommand('e2e-sa.showVersion', () => showVersion()),
    vscode.commands.registerCommand('e2e-sa.enterLicense', () => enterLicense(licenseService)),
    vscode.commands.registerCommand('e2e-sa.installProTools', () => installProTools(context, featureGate))
  );
}

export function deactivate() {}