#!/usr/bin/env bash
# Builds a static copy of the site for Hostinger (served from the domain root) and zips it.
#   SITE_URL=https://www.example.in npm run build:hostinger   ->  hostinger-site.zip
set -euo pipefail
: "${SITE_URL:?Set SITE_URL, e.g. SITE_URL=https://www.vertextechnologies.in}"
ROOT=$(pwd)
TMP=$(mktemp -d "$ROOT/../.vertex-hostinger.XXXX")
tar -C "$ROOT" --exclude=./node_modules --exclude=./.next --exclude=./out --exclude=./.git -cf - . | tar -C "$TMP" -xf -
cp -al "$ROOT/node_modules" "$TMP/node_modules"  # hard links: fast, no extra space
cd "$TMP"
CI=1 PAGES_BASE_PATH="" NEXT_PUBLIC_SITE_URL="$SITE_URL" npx tsx scripts/pages/prepare.tsx
CI=1 GITHUB_PAGES=1 PAGES_BASE_PATH="" NEXT_PUBLIC_SITE_URL="$SITE_URL" \
  NEXT_PUBLIC_SUPABASE_URL="${NEXT_PUBLIC_SUPABASE_URL:-https://tuoayhprynkxpexwwpng.supabase.co}" \
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="${NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:-sb_publishable_Foyt8Wyo4ZXMupOY5ncWjw_t_b7C7IQ}" \
  npx next build
cd out && rm -f "$ROOT/hostinger-site.zip" && zip -qr "$ROOT/hostinger-site.zip" . -x '.nojekyll'
echo "Wrote $ROOT/hostinger-site.zip"
rm -rf "$TMP"
