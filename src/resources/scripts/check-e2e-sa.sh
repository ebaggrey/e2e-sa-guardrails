#!/usr/bin/env bash
set -euo pipefail

CONST="constitution.md"
SNIPPETS=".vscode/snippets/markdown.json"
MAX_LINES="${CONSTITUTION_MAX_LINES:-15}"

fail() { echo "ERROR: $1"; exit 1; }
ok()   { echo "OK: $1"; }
warn() { echo "WARN: $1"; }

# --- Constitution exists ---
[ -f "$CONST" ] || fail "Missing $CONST"
ok "Found $CONST"

# --- Header regex ---
LINE1=$(head -n1 "$CONST")
[[ "$LINE1" =~ ^#\ Constitution\ v[0-9]+\ -\ [0-9]{4}-[0-9]{2}-[0-9]{2}\ -\ slices\ [0-9]+-[0-9]+$ ]] || fail "Bad header: $LINE1"
ok "Header valid: $LINE1"

# --- Body line budget (bullet rules only, excluding HTML comment block and header) ---
BODY=$(awk '
  /^<!--/ { in_comment=1; next }
  /-->/   { in_comment=0; next }
  in_comment { next }
  NR==1 { next }
  /^[[:space:]]*$/ { next }
  /^[[:space:]]*-/ { count++ }
  END { print count+0 }
' "$CONST")
[ "$BODY" -le "$MAX_LINES" ] || fail "Constitution body has $BODY rules > $MAX_LINES (raise CONSTITUTION_MAX_LINES if intentional)"
ok "Body budget: $BODY/$MAX_LINES"

# --- Snippets file (optional; extension contribution point provides snippets in minimal workspaces) ---
if [ -f "$SNIPPETS" ]; then
  command -v node >/dev/null || fail "node required for JSON validation"

  node -e '
  const fs = require("fs");
  const raw = fs.readFileSync(process.argv[1], "utf8");
  let j;
  try { j = JSON.parse(raw); } catch (e) { console.error("Invalid JSON:", e.message); process.exit(1); }
  const expected = ["e2e-scope","e2e-contract","e2e-test","e2e-execute","e2e-validate","e2e-inst","e2e-ui","e2e-stack"];
  const prefixes = Object.values(j).filter(v => v && v.prefix).map(v => v.prefix);
  const missing = expected.filter(p => !prefixes.includes(p));
  if (missing.length) { console.error("Missing snippet prefixes:", missing.join(", ")); process.exit(1); }
  console.log("Snippets valid; " + expected.length + " prefixes present");
  ' "$SNIPPETS"
  ok "Snippets valid"

  # --- Only e2e-scope injects the constitution ---
  node -e '
  const fs = require("fs");
  const j = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
  const inject = Object.entries(j)
    .filter(([, v]) => Array.isArray(v.body) && v.body.join("\n").includes("PASTE CONSTITUTION.MD"))
    .map(([k]) => k);
  if (inject.length > 1 || (inject.length === 1 && !inject[0].includes("Scope"))) {
    console.error("Constitution injection must appear in Scope only. Found:", inject);
    process.exit(1);
  }
  if (inject.length === 0) {
    console.log("Note: no snippet injects PASTE CONSTITUTION.MD (empty bodies?).");
  } else {
    console.log("Constitution injected in Scope snippet only");
  }
  ' "$SNIPPETS"
  ok "Injection rule verified"
else
  warn "$SNIPPETS not found — extension contribution point provides snippets"
fi

# --- Archive integrity ---
if [ -d docs/adr/archive ]; then
  ok "ADR archive folder present"
else
  warn "docs/adr/archive missing — create before first compression"
fi

# --- Required folders ---
for d in docs/contracts docs/slices docs/adr docs/prompts; do
  if [ -d "$d" ]; then
    ok "Folder present: $d"
  else
    warn "Folder missing: $d"
  fi
done

ok "All constitution/snippet checks passed"