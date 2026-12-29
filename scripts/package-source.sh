#!/usr/bin/env bash
# Packs the committed code for hosts that build it themselves (GoDaddy): scripts/package-source.sh <new.zip>
set -euo pipefail
OUT=$(realpath -m "${1:-shivtech-source.zip}"); cd "$(dirname "$0")/.."
[ ! -e "$OUT" ] || { echo "$OUT already exists"; exit 1; }
mkdir -p "$(dirname "$OUT")"
git ls-files | grep -vE '^(tests/|playwright|eslint|scripts/package|\.gitignore)' | zip -q@ "$OUT"
echo "Packed $OUT"
