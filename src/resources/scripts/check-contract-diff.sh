#!/usr/bin/env bash
set -euo pipefail

BASELINE_BRANCH="${1:-main}"
CURRENT_CONTRACT="docs/contracts/Slice-01-CreateTask-Contract.md"
TEMP_BASELINE="baseline-contract.tmp"

echo "Fetching baseline contract from origin/$BASELINE_BRANCH..."

if git show "origin/$BASELINE_BRANCH:$CURRENT_CONTRACT" > "$TEMP_BASELINE" 2>/dev/null; then
  echo "Baseline found."
else
  echo "No baseline found on $BASELINE_BRANCH. Skipping diff."
  rm -f "$TEMP_BASELINE"
  exit 0
fi

echo "Comparing current contract against baseline..."
if diff -q "$TEMP_BASELINE" "$CURRENT_CONTRACT" > /dev/null; then
  echo "No changes detected in the Contract."
  rm -f "$TEMP_BASELINE"
  exit 0
fi

echo "Contract modifications detected!"
echo "--------------------------------------------------"
diff -u "$TEMP_BASELINE" "$CURRENT_CONTRACT" || true
echo "--------------------------------------------------"
rm -f "$TEMP_BASELINE"

echo "Blocker: Contract changed. Please update the version or get Director approval."
exit 1