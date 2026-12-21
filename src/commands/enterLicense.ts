import * as vscode from 'vscode';
import { LicenseService } from '../licensing/licenseValidator';

let outputChannel: vscode.OutputChannel | undefined;

export async function enterLicense(licenseService: LicenseService) {
  if (!outputChannel) {
    outputChannel = vscode.window.createOutputChannel('E2E-SA License');
  }
  outputChannel.show(true);
  outputChannel.appendLine('enterLicense invoked');

  const key = await vscode.window.showInputBox({
    prompt: 'Enter your E2E-SA Guardrails license key',
    placeHolder: 'E2ESA-XXXX-XXXX-XXXX',
    ignoreFocusOut: true,
    validateInput: (value) => (value ? undefined : 'License key cannot be empty'),
  });

  outputChannel.appendLine(`input result = ${key ?? '(undefined)'}`);
 console.log('E2E-SA: input result =', key);
  if (!key) {
     console.log('E2E-SA: input was empty or cancelled');
    return;
  }

  const result = await licenseService.validate(key);
  console.log('E2E-SA: validate result =', result);
  outputChannel.appendLine(`validate result = ${JSON.stringify(result)}`);

  if (result.valid) {
    await vscode.workspace
      .getConfiguration('e2e-sa')
      .update('licenseKey', key, vscode.ConfigurationTarget.Global);
    vscode.window.showInformationMessage(
      `E2E-SA: ${result.tier.toUpperCase()} license activated.`
    );
  } else {
    vscode.window.showWarningMessage(
      `E2E-SA: License invalid (${result.reason ?? 'unknown'}).`
    );
  }
}