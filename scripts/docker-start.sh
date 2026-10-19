#!/bin/sh
set -eu
cd /app

# Keep native dependencies separate from the host. Reinstall when the lockfile,
# npm options, Node version or platform changes; cache across content updates.
fingerprint="$(node --input-type=module <<'NODE'
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
const hash = createHash('sha256');
for (const file of ['package.json', 'package-lock.json', '.npmrc']) {
  hash.update(file).update(readFileSync(file));
}
hash.update(JSON.stringify([process.version, process.platform, process.arch]));
console.log(hash.digest('hex'));
NODE
)"
marker=/app/node_modules/.smartpi-dependencies
if [ ! -f "$marker" ] || [ "$(cat "$marker")" != "$fingerprint" ]; then
  echo '[smartpi-docs] Installing locked dependencies for this Node runtime.'
  rm -f "$marker"
  npm ci --omit=dev --no-audit --no-fund
  printf '%s\n' "$fingerprint" > "$marker"
else
  echo '[smartpi-docs] Reusing dependencies; lockfile and Node runtime match.'
fi

# Rebuild mounted content on every start so a restart publishes host edits.
npm run check
npm test
npm run build
exec node dist/server/entry.mjs
