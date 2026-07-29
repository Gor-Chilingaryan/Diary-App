#!/bin/bash
# Packs the diary-app project into diary-app-updated.zip,
# excluding node_modules, .expo and .env.
set -e

OUT="diary-app-updated.zip"
rm -f "$OUT"

zip -r "$OUT" . \
  -x "node_modules/*" \
  -x ".expo/*" \
  -x ".env" \
  -x "*.DS_Store" \
  -x "$OUT"

echo "Created $OUT"
