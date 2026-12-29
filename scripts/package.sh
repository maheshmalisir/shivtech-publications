#!/usr/bin/env bash
# Builds the store and packs it for hosts with cPanel: scripts/package.sh <output.zip>
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=$(realpath -m "${1:-shivtech-store.zip}")
STANDALONE=1 npm run build
W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
cp -r .next/standalone "$W/store"
rm -f "$W"/store/.env*
cp -r public "$W/store/public"
cp -r .next/static "$W/store/.next/static"
cp deploy/app.js "$W/app.js"
mkdir -p "$(dirname "$OUT")"; rm -f "$OUT"
(cd "$W" && zip -qr "$OUT" app.js store)
echo "Packed $OUT"
