#!/bin/sh
# JPEG copies of every build picture for the link previews (src/lib/og/preview-image.tsx): next/og can't draw WebP.
# Run on a Mac after adding or changing a build picture; tests/unit/og-pictures.test.ts fails while one is missing.
set -e
cd "$(dirname "$0")/.."
node -e '
const fs = require("fs");
const files = new Set();
for (const f of fs.readdirSync("content/builds")) {
  const b = JSON.parse(fs.readFileSync("content/builds/" + f, "utf8"));
  if (b.picture && b.picture.file) files.add(b.picture.file);
}
console.log([...files].join("\n"));
' | while read -r file; do
  out="src/lib/og/pictures/${file%.*}.jpg"
  mkdir -p "$(dirname "$out")"
  sips -s format jpeg -s formatOptions 85 "public/$file" --out "$out" >/dev/null
done
