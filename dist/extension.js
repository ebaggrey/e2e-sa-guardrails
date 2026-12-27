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
var vscode7 = __toESM(require("vscode"));
var fs5 = __toESM(require("fs"));
var path5 = __toESM(require("path"));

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

// src/licensing/licenseValidator.ts
var crypto = __toESM(require("crypto"));
var os = __toESM(require("os"));
var import_child_process = require("child_process");
var CACHE_KEY = "e2e-sa.license.cache";
var VALID_TTL_MS = 24 * 60 * 60 * 1e3;
var INVALID_TTL_MS = 60 * 60 * 1e3;
var OFFLINE_GRACE_MS = 72 * 60 * 60 * 1e3;
var REQUEST_TIMEOUT_MS = 15e3;
var API_URL = "https://e2e-sa-license.ebaggrey.workers.dev/v1/license/validate";
var LicenseService = class {
  constructor(context) {
    this.context = context;
  }
  context;
  getMachineId() {
    const raw = `${os.hostname()}|${os.platform()}|${os.arch()}`;
    return crypto.createHash("sha256").update(raw).digest("hex").slice(0, 16);
  }
  getStoredCache() {
    return this.context.globalState.get(CACHE_KEY);
  }
  async setStoredCache(cache) {
    await this.context.globalState.update(CACHE_KEY, cache);
  }
  isWithinOfflineGrace(cached, now) {
    if (!cached.response.valid || now - cached.cachedAt >= OFFLINE_GRACE_MS) {
      return false;
    }
    if (cached.response.expiresAt) {
      const licenseExpiry = Date.parse(cached.response.expiresAt);
      if (!Number.isNaN(licenseExpiry) && now >= licenseExpiry) {
        return false;
      }
    }
    return true;
  }
  sendViaCurl(url, body) {
    return new Promise((resolve, reject) => {
      const curlBin = process.platform === "win32" ? "curl.exe" : "curl";
      const marker = "\n__HTTP_STATUS__:";
      const child = (0, import_child_process.execFile)(
        curlBin,
        [
          "-4",
          "-sS",
          "--max-time",
          String(Math.ceil(REQUEST_TIMEOUT_MS / 1e3)),
          "-X",
          "POST",
          url,
          "-H",
          "Content-Type: application/json",
          "-H",
          "Accept: application/json",
          "-H",
          "User-Agent: E2E-SA-Guardrails-VSCode",
          "--data-binary",
          "@-",
          "-w",
          `${marker}%{http_code}`
        ],
        { timeout: REQUEST_TIMEOUT_MS + 1e3 },
        (err, stdout, stderr) => {
          if (err) {
            reject(new Error(`curl failed: ${stderr || err.message}`));
            return;
          }
          const idx = stdout.lastIndexOf(marker);
          if (idx === -1) {
            reject(new Error("Unexpected response format from curl"));
            return;
          }
          const responseBody = stdout.slice(0, idx);
          const status = Number(stdout.slice(idx + marker.length).trim());
          resolve({ status, body: responseBody });
        }
      );
      child.stdin?.write(body);
      child.stdin?.end();
    });
  }
  async callApi(key) {
    const payload = {
      licenseKey: key,
      extensionVersion: this.context.extension.packageJSON.version,
      machineId: this.getMachineId()
    };
    const { status, body: data } = await this.sendViaCurl(
      API_URL,
      JSON.stringify(payload)
    );
    if (status >= 200 && status < 300) {
      try {
        return JSON.parse(data);
      } catch {
        throw new Error("Invalid JSON response from license server");
      }
    }
    if (status === 400 || status === 401 || status === 403 || status === 404) {
      try {
        const parsed = JSON.parse(data);
        return {
          valid: false,
          tier: "free",
          reason: parsed.reason ?? "invalid_key"
        };
      } catch {
        return { valid: false, tier: "free", reason: "invalid_key" };
      }
    }
    throw new Error(`Server error HTTP ${status}`);
  }
  async validate(key, forceRefresh = false) {
    if (!key) {
      return { valid: false, tier: "free", reason: "invalid_key" };
    }
    const now = Date.now();
    const cached = this.getStoredCache();
    if (!forceRefresh && cached && now < cached.expiresAt) {
      return cached.response;
    }
    try {
      const result = await this.callApi(key);
      const ttl = result.valid ? VALID_TTL_MS : INVALID_TTL_MS;
      await this.setStoredCache({
        response: result,
        cachedAt: now,
        expiresAt: now + ttl
      });
      return result;
    } catch {
      if (cached && this.isWithinOfflineGrace(cached, now)) {
        return cached.response;
      }
      return { valid: false, tier: "free", reason: "invalid_key" };
    }
  }
  getCurrentTier() {
    const cached = this.getStoredCache();
    if (!cached) {
      return "free";
    }
    const now = Date.now();
    if (cached.response.valid && now < cached.expiresAt) {
      return cached.response.tier;
    }
    if (this.isWithinOfflineGrace(cached, now)) {
      return cached.response.tier;
    }
    return "free";
  }
  getCachedResponse() {
    return this.getStoredCache()?.response;
  }
  async clearCache() {
    await this.context.globalState.update(CACHE_KEY, void 0);
  }
};

// src/commands/enterLicense.ts
var vscode4 = __toESM(require("vscode"));
var outputChannel;
async function enterLicense(licenseService) {
  if (!outputChannel) {
    outputChannel = vscode4.window.createOutputChannel("E2E-SA License");
  }
  outputChannel.show(true);
  outputChannel.appendLine("enterLicense invoked");
  const key = await vscode4.window.showInputBox({
    prompt: "Enter your E2E-SA Guardrails license key",
    placeHolder: "E2ESA-XXXX-XXXX-XXXX",
    ignoreFocusOut: true,
    validateInput: (value) => value ? void 0 : "License key cannot be empty"
  });
  outputChannel.appendLine(`input result = ${key ?? "(undefined)"}`);
  if (!key) {
    return;
  }
  const result = await licenseService.validate(key, true);
  outputChannel.appendLine(`validate result = ${JSON.stringify(result)}`);
  if (result.valid) {
    await vscode4.workspace.getConfiguration("e2e-sa").update("licenseKey", key, vscode4.ConfigurationTarget.Global);
    vscode4.window.showInformationMessage(
      `E2E-SA: ${result.tier.toUpperCase()} license activated.`
    );
  } else {
    vscode4.window.showWarningMessage(
      `E2E-SA: License invalid (${result.reason ?? "unknown"}).`
    );
  }
}

// src/commands/installProTools.ts
var vscode5 = __toESM(require("vscode"));
var fs4 = __toESM(require("fs"));
var path4 = __toESM(require("path"));
async function installProTools(context, featureGate) {
  if (!featureGate.requireFeature("knowledge-manager")) {
    return;
  }
  const folders = vscode5.workspace.workspaceFolders;
  if (!folders) {
    vscode5.window.showErrorMessage("E2E-SA: No workspace folder open.");
    return;
  }
  const root = folders[0].uri.fsPath;
  const resources = path4.join(context.extensionPath, "src", "resources");
  const constitutionPath = path4.join(root, "constitution.md");
  if (!fs4.existsSync(constitutionPath)) {
    const choice = await vscode5.window.showWarningMessage(
      "E2E-SA: This workspace has not been scaffolded yet (constitution.md not found). Pro tools expect the free-tier scaffold to exist.",
      "Run Scaffold Project first",
      "Install Pro tools anyway",
      "Cancel"
    );
    if (choice === "Run Scaffold Project first") {
      await vscode5.commands.executeCommand("e2e-sa.scaffoldProject");
      vscode5.window.showInformationMessage(
        'E2E-SA: scripts copied. Run setup.ps1 to complete the scaffold, then re-run "E2E-SA: Install Pro Tools".'
      );
      return;
    }
    if (choice !== "Install Pro tools anyway") {
      return;
    }
  }
  const copied = [];
  const agentsDir = path4.join(root, ".github", "agents");
  fs4.mkdirSync(agentsDir, { recursive: true });
  const kmSource = path4.join(resources, "config", "knowledge-manager.agent.md");
  if (fs4.existsSync(kmSource)) {
    fs4.copyFileSync(kmSource, path4.join(agentsDir, "knowledge-manager.agent.md"));
    copied.push("Knowledge Manager agent");
  }
  const scriptsDir = path4.join(root, "scripts");
  fs4.mkdirSync(scriptsDir, { recursive: true });
  const cdSource = path4.join(resources, "scripts", "check-contract-diff.sh");
  if (fs4.existsSync(cdSource)) {
    fs4.copyFileSync(cdSource, path4.join(scriptsDir, "check-contract-diff.sh"));
    copied.push("Contract diff script");
  }
  const workflowsDir = path4.join(root, ".github", "workflows");
  fs4.mkdirSync(workflowsDir, { recursive: true });
  const cwSource = path4.join(resources, "config", "contract-diff-workflow.yml");
  if (fs4.existsSync(cwSource)) {
    fs4.copyFileSync(cwSource, path4.join(workflowsDir, "contract-diff.yml"));
    copied.push("Contract diff workflow");
  }
  const registryTarget = path4.join(root, "slices.json");
  const registrySource = path4.join(resources, "templates", "slices.json");
  if (!fs4.existsSync(registryTarget) && fs4.existsSync(registrySource)) {
    fs4.copyFileSync(registrySource, registryTarget);
    copied.push("Slice registry template");
  }
  const dashboardSource = path4.join(resources, "scripts", "generate-dashboard.sh");
  if (fs4.existsSync(dashboardSource)) {
    fs4.copyFileSync(dashboardSource, path4.join(scriptsDir, "generate-dashboard.sh"));
    copied.push("Dashboard generator");
  }
  const verificationSource = path4.join(resources, "config", "adr-verification.md");
  if (fs4.existsSync(verificationSource)) {
    fs4.copyFileSync(verificationSource, path4.join(root, ".github", "ADR_VERIFICATION.md"));
    copied.push("ADR verification guide");
  }
  const eslintRuleSource = path4.join(resources, "config", "eslint-rule-no-plain-state.js");
  if (fs4.existsSync(eslintRuleSource)) {
    fs4.copyFileSync(eslintRuleSource, path4.join(scriptsDir, "eslint-rule-no-plain-state.js"));
    copied.push("ESLint rule");
  }
  const roslynSource = path4.join(resources, "config", "roslyn-analyzer-controller-dbcontext.cs");
  if (fs4.existsSync(roslynSource)) {
    fs4.copyFileSync(roslynSource, path4.join(scriptsDir, "roslyn-analyzer-controller-dbcontext.cs"));
    copied.push("Roslyn analyzer");
  }
  if (copied.length > 0) {
    vscode5.window.showInformationMessage(`E2E-SA: Pro tools installed (${copied.join(", ")}).`);
  } else {
    vscode5.window.showInformationMessage("E2E-SA: Pro license active, but no Pro resources were found.");
  }
}

// src/licensing/featureGate.ts
var vscode6 = __toESM(require("vscode"));
var FEATURE_TIERS = {
  "knowledge-manager": "pro",
  "contract-diff": "pro",
  "slice-registry": "pro",
  "adr-analyzers": "pro",
  "audit-trail": "enterprise",
  "sso": "enterprise"
};
var TIER_RANK = {
  free: 0,
  pro: 1,
  enterprise: 2
};
var FeatureGate = class {
  constructor(licenseService) {
    this.licenseService = licenseService;
  }
  licenseService;
  isEnabled(feature) {
    const requiredTier = FEATURE_TIERS[feature] ?? "pro";
    const currentTier = this.licenseService.getCurrentTier();
    return TIER_RANK[currentTier] >= TIER_RANK[requiredTier];
  }
  requireFeature(feature) {
    if (this.isEnabled(feature)) {
      return true;
    }
    vscode6.window.showWarningMessage(
      `E2E-SA: "${feature}" requires a Pro or Enterprise license. Run "E2E-SA: Enter License Key" to activate.`
    );
    return false;
  }
};

// src/extension.ts
function activate(context) {
  console.log("E2E-SA Guardrails extension activated.");
  const licenseService = new LicenseService(context);
  const featureGate = new FeatureGate(licenseService);
  const statusBar = vscode7.window.createStatusBarItem(vscode7.StatusBarAlignment.Left, 100);
  statusBar.command = "e2e-sa.showVersion";
  context.subscriptions.push(statusBar);
  const updateStatusBar = () => {
    const folders = vscode7.workspace.workspaceFolders;
    if (!folders) {
      statusBar.hide();
      return;
    }
    const constitutionPath = path5.join(folders[0].uri.fsPath, "constitution.md");
    if (fs5.existsSync(constitutionPath)) {
      const firstLine = fs5.readFileSync(constitutionPath, "utf8").split("\n")[0];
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
  vscode7.workspace.onDidSaveTextDocument((doc) => {
    if (doc.fileName.endsWith("constitution.md")) {
      updateStatusBar();
    }
  });
  vscode7.workspace.onDidChangeWorkspaceFolders(() => {
    updateStatusBar();
  });
  context.subscriptions.push(
    vscode7.commands.registerCommand("e2e-sa.refreshStatusBar", () => updateStatusBar())
  );
  context.subscriptions.push(
    vscode7.commands.registerCommand("e2e-sa.clearLicenseCache", async () => {
      await licenseService.clearCache();
      vscode7.window.showInformationMessage("E2E-SA: license cache cleared.");
    }),
    vscode7.commands.registerCommand("e2e-sa.scaffoldProject", () => scaffoldProject(context)),
    vscode7.commands.registerCommand("e2e-sa.initConstitution", () => initConstitution(context)),
    vscode7.commands.registerCommand("e2e-sa.showVersion", () => showVersion()),
    vscode7.commands.registerCommand("e2e-sa.enterLicense", () => enterLicense(licenseService)),
    vscode7.commands.registerCommand("e2e-sa.installProTools", () => installProTools(context, featureGate))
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
