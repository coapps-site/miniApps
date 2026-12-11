#!/usr/bin/env node
// Regenerates en/index.html's embedded offline bundle (the <script type="application/json"
// id="pages"> blob used by the file:// / downloaded-copy code path) from the current
// content of the five AIRKEY engine files. Run this any time one of those files changes,
// or let CI run it automatically before every deploy (see .github/workflows/deploy-pages.yml)
// so the deployed/downloadable site can never serve a stale embedded copy.
//
// Usage: node scripts/sync-launcher-bundle.js [--check]
//   --check  Exit with a non-zero status if index.html's embedded bundle is already
//            out of sync, without writing anything. Useful for a CI verification gate
//            in addition to (or instead of) auto-regenerating at deploy time.

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const indexPath = path.join(root, 'en', 'index.html');

const files = {
  'ahu-report': 'ahu-report/index.html',
  'ahu-report-outdoor': 'ahu-report/outdoor.html',
  'air-flow': 'air-flow/index.html',
  'air-network': 'air-network/index.html',
  'particle-model': 'particle-model/index.html',
  'service-fluid': 'service-fluid/index.html',
};

function buildBundle() {
  const embedded = {};
  for (const [key, rel] of Object.entries(files)) {
    embedded[key] = fs.readFileSync(path.join(root, rel), 'utf8');
  }
  let json = JSON.stringify(embedded);
  // Escape every literal "<script" occurrence (opening AND closing tags) so the browser's
  // HTML tokenizer never terminates this <script type="application/json"> element early.
  // IMPORTANT: "</script" must be escaped as its own step first -- it is NOT matched by a
  // plain "<script" replace, because the "/" breaks the substring match ("<script" requires
  // "<" immediately followed by "s", but "</script" has "/" in that position). Escaping only
  // "<script" and not "</script" was the exact bug that silently corrupted a prior build of
  // this bundle (valid-looking in isolation, but produced unparseable JSON once embedded,
  // because every engine file contains multiple </script> tags).
  json = json.split('</script').join('\\u003c/script').split('<script').join('\\u003cscript');
  return json;
}

function currentBundle() {
  const html = fs.readFileSync(indexPath, 'utf8');
  const marker = '<script type="application/json" id="pages">';
  const start = html.indexOf(marker);
  if (start === -1) throw new Error('Could not find the embedded bundle <script> tag in index.html');
  const tagEnd = start + marker.length;
  const blobEnd = html.indexOf('</script>', tagEnd);
  if (blobEnd === -1) throw new Error('Could not find the end of the embedded bundle in index.html');
  return { html, tagEnd, blobEnd };
}

const checkOnly = process.argv.includes('--check');
const newJson = buildBundle();

// Always validate before touching anything on disk.
JSON.parse(newJson);

const { html, tagEnd, blobEnd } = currentBundle();
const oldJson = html.slice(tagEnd, blobEnd);

if (oldJson === newJson) {
  console.log('Launcher bundle already in sync with the current engine files.');
  process.exit(0);
}

if (checkOnly) {
  console.error('Launcher bundle is OUT OF SYNC with the current engine files.');
  console.error('Run `node scripts/sync-launcher-bundle.js` to fix, or let the deploy workflow regenerate it automatically.');
  process.exit(1);
}

const newHtml = html.slice(0, tagEnd) + newJson + html.slice(blobEnd);
fs.writeFileSync(indexPath, newHtml, 'utf8');
console.log('Launcher bundle regenerated (' + newJson.length + ' bytes).');
