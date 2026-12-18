"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/extension.ts
var extension_exports = {};
__export(extension_exports, {
  activate: () => activate,
  deactivate: () => deactivate
});
module.exports = __toCommonJS(extension_exports);
var vscode4 = __toESM(require("vscode"));
var fs4 = __toESM(require("fs"));
var path4 = __toESM(require("path"));

// src/commands/scaffoldProject.ts
var vscode = __toESM(require("vscode"));
var fs = __toESM(require("fs"));
var path = __toESM(require("path"));
async function scaffoldProject(context) {
  const folders = vscode.workspace.workspaceFolders;
  if (!folders) {
    vscode.window.showErrorMessage("E2E-SA: No workspace folder open.");
    return;
  }
  const root = folders[0].uri.fsPath;
  const resources = path.join(context.extensionPath, "src", "resources");
  const scriptsDir = path.join(root, "scripts");
  fs.mkdirSync(scriptsDir, { recursive: true });
  fs.copyFileSync(path.join(resources, "scripts", "setup.ps1"), path.join(scriptsDir, "setup.ps1"));
  fs.copyFileSync(path.join(resources, "scripts", "check-e2e-sa.sh"), path.join(scriptsDir, "check-e2e-sa.sh"));
  vscode.window.showInformationMessage("E2E-SA: scripts copied. Run setup.ps1 to scaffold.");
}

// src/commands/initConstitution.ts
var vscode2 = __toESM(require("vscode"));
var fs2 = __toESM(require("fs"));
var path2 = __toESM(require("path"));
async function initConstitution(context) {
  const folders = vscode2.workspace.workspaceFolders;
  if (!folders) {
    vscode2.window.showErrorMessage("E2E-SA: No workspace folder open.");
    return;
  }
  const root = folders[0].uri.fsPath;
  const target = path2.join(root, "constitution.md");
  if (fs2.existsSync(target)) {
    const overwrite = await vscode2.window.showWarningMessage(
      "constitution.md already exists. Overwrite?",
      "Yes",
      "No"
    );
    if (overwrite !== "Yes") {
      return;
    }
  }
  fs2.copyFileSync(
    path2.join(context.extensionPath, "src", "resources", "templates", "constitution.md"),
    target
  );
  vscode2.window.showInformationMessage("E2E-SA: constitution.md initialized.");
  await vscode2.commands.executeCommand("e2e-sa.refreshStatusBar");
}

// src/commands/showVersion.ts
var vscode3 = __toESM(require("vscode"));
var fs3 = __toESM(require("fs"));
var path3 = __toESM(require("path"));
async function showVersion() {
  const folders = vscode3.workspace.workspaceFolders;
  if (!folders) {
    vscode3.window.showErrorMessage("E2E-SA: No workspace folder open.");
    return;
  }
  const constitutionPath = path3.join(folders[0].uri.fsPath, "constitution.md");
  if (!fs3.existsSync(constitutionPath)) {
    vscode3.window.showWarningMessage("E2E-SA: constitution.md not found.");
    return;
  }
  const firstLine = fs3.readFileSync(constitutionPath, "utf8").split("\n")[0];
  const match = firstLine.match(/# Constitution (v\d+)/);
  if (match) {
    vscode3.window.showInformationMessage(`E2E-SA: Constitution ${match[1]}`);
  } else {
    vscode3.window.showWarningMessage("E2E-SA: Constitution header is malformed.");
  }
}

// src/extension.ts
function activate(context) {
  console.log("E2E-SA Guardrails extension activated.");
  const statusBar = vscode4.window.createStatusBarItem(vscode4.StatusBarAlignment.Left, 100);
  statusBar.command = "e2e-sa.showVersion";
  context.subscriptions.push(statusBar);
  const updateStatusBar = () => {
    const folders = vscode4.workspace.workspaceFolders;
    if (!folders) {
      statusBar.hide();
      return;
    }
    const constitutionPath = path4.join(folders[0].uri.fsPath, "constitution.md");
    if (fs4.existsSync(constitutionPath)) {
      const firstLine = fs4.readFileSync(constitutionPath, "utf8").split("\n")[0];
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
  vscode4.workspace.onDidSaveTextDocument((doc) => {
    if (doc.fileName.endsWith("constitution.md")) {
      updateStatusBar();
    }
  });
  vscode4.workspace.onDidChangeWorkspaceFolders(() => {
    updateStatusBar();
  });
  context.subscriptions.push(
    vscode4.commands.registerCommand("e2e-sa.refreshStatusBar", () => updateStatusBar())
  );
  context.subscriptions.push(
    vscode4.commands.registerCommand("e2e-sa.scaffoldProject", () => scaffoldProject(context)),
    vscode4.commands.registerCommand("e2e-sa.initConstitution", () => initConstitution(context)),
    vscode4.commands.registerCommand("e2e-sa.showVersion", () => showVersion())
  );
}
function deactivate() {
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  activate,
  deactivate
});
//# sourceMappingURL=extension.js.map
