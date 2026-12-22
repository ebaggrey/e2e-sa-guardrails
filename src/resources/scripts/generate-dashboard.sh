#!/usr/bin/env bash
set -euo pipefail

REGISTRY="slices.json"
OUTPUT="docs/slices-dashboard.html"

if [ ! -f "$REGISTRY" ]; then
  echo "ERROR: $REGISTRY not found."
  exit 1
fi

node -e '
const fs = require("fs");
const data = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
const slices = data.slices || [];
const squads = data.squads || [];

let html = `<!DOCTYPE html>
<html>
<head>
  <title>E2E-SA Slice Registry Dashboard</title>
  <style>
    body { font-family: system-ui; margin: 2rem; }
    table { border-collapse: collapse; width: 100%; }
    th, td { padding: 0.5rem; border: 1px solid #ddd; text-align: left; }
    th { background: #f5f5f5; }
    .completed { background: #d4edda; }
    .in-progress { background: #fff3cd; }
    .planned { background: #e2e3e5; }
    .archived { background: #f8d7da; }
  </style>
</head>
<body>
  <h1>Slice Registry</h1>
  <p>Last updated: ${data.lastUpdated || "unknown"}</p>
  <table>
    <thead>
      <tr><th>ID</th><th>Title</th><th>Squad</th><th>Status</th><th>ADRs</th><th>Migrations</th></tr>
    </thead>
    <tbody>
`;

for (const s of slices) {
  html += `<tr class="${s.status}">
    <td>${s.id}</td>
    <td>${s.title}</td>
    <td>${s.squad || ""}</td>
    <td>${s.status}</td>
    <td>${(s.adrs || []).join(", ")}</td>
    <td>${(s.migrations || []).join(", ")}</td>
  </tr>`;
}

html += `</tbody></table></body></html>`;
fs.writeFileSync(process.argv[2], html);
' "$REGISTRY" "$OUTPUT"

echo "Dashboard generated: $OUTPUT"