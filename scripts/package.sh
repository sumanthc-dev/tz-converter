#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$ROOT_DIR"

if [[ ! -f "manifest.json" ]]; then
  echo "Error: manifest.json not found in $ROOT_DIR" >&2
  exit 1
fi

# Read version and verify all icon paths declared in manifest.json
VERSION=""
if command -v node >/dev/null 2>&1; then
  VERSION="$(node -e '
    const fs = require("fs");
    const m = JSON.parse(fs.readFileSync("manifest.json", "utf8"));
    const icons = new Set([
      ...Object.values(m.icons || {}),
      ...Object.values((m.action && m.action.default_icon) || {})
    ]);
    for (const iconPath of icons) {
      if (!fs.existsSync(iconPath)) {
        console.error(`Error: icon file listed in manifest.json is missing: ${iconPath}`);
        process.exit(1);
      }
    }
    if (!m.version) {
      console.error("Error: version missing in manifest.json");
      process.exit(1);
    }
    process.stdout.write(String(m.version));
  ')"
elif command -v python3 >/dev/null 2>&1; then
  VERSION="$(python3 -c '
import json, os, sys
with open("manifest.json", "r", encoding="utf-8") as f:
    m = json.load(f)
icons = set((m.get("icons") or {}).values()) | set(((m.get("action") or {}).get("default_icon") or {}).values())
for p in sorted(icons):
    if not os.path.exists(p):
        print(f"Error: icon file listed in manifest.json is missing: {p}", file=sys.stderr)
        sys.exit(1)
ver = m.get("version")
if not ver:
    print("Error: version missing in manifest.json", file=sys.stderr)
    sys.exit(1)
sys.stdout.write(str(ver))
')"
else
  echo "Error: node or python3 is required to parse manifest.json" >&2
  exit 1
fi

mkdir -p dist
ZIP_PATH="dist/tz-converter-v${VERSION}.zip"
rm -f "$ZIP_PATH"

INCLUDE_ITEMS=(
  "manifest.json"
  "popup.html"
  "popup.css"
  "popup.js"
  "tz-utils.js"
  "city-data.js"
  "storage.js"
)

if [[ -f "icons.js" ]]; then
  INCLUDE_ITEMS+=("icons.js")
fi

if [[ -d "icons" ]]; then
  INCLUDE_ITEMS+=("icons")
fi

for item in "${INCLUDE_ITEMS[@]}"; do
  if [[ ! -e "$item" ]]; then
    echo "Error: required file or directory missing: $item" >&2
    exit 1
  fi
done

zip -rq "$ZIP_PATH" "${INCLUDE_ITEMS[@]}" \
  -x "tests/*" "docs/*" "store/*" "scripts/*" ".git/*" ".github/*" "*.md"

echo "$ZIP_PATH"
