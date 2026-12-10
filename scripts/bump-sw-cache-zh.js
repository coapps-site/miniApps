#!/usr/bin/env node
// Bumps air-zh/sw.js's cache version so an already-installed AIR-ZH PWA is forced to
// re-fetch everything on its next visit, instead of serving its old cache-first copies
// forever. Sibling of scripts/bump-sw-cache.js (the English launcher's equivalent script).
// Browsers only re-run a service worker's install/activate lifecycle when the service
// worker FILE ITSELF changes (a byte diff against the previously installed script) --
// regenerating air-zh/index.html or any -zh engine file does nothing by itself for
// someone who already has the AIR-ZH PWA installed, since air-zh/sw.js's cache-first
// fetch handler keeps serving whatever it cached under the old version name.
//
// Usage: node scripts/bump-sw-cache-zh.js [version]
//   version  Optional explicit version string to use (e.g. a commit SHA). If
//            omitted, a random one is generated -- fine for a manual local run,
//            but CI should pass something stable/traceable like ${{ github.sha }}.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const swPath = path.resolve(__dirname, '..', 'air-zh', 'sw.js');
const version = (process.argv[2] || crypto.randomBytes(7).toString('hex')).slice(0, 14);

let sw = fs.readFileSync(swPath, 'utf8');
const re = /const cacheName = prefix \+ '([^']*)';/;
const m = sw.match(re);
if (!m) throw new Error("Could not find air-zh/sw.js's cacheName line to bump");

if (m[1] === version) {
  console.log('air-zh/sw.js cache version already set to', version);
  process.exit(0);
}

sw = sw.replace(re, `const cacheName = prefix + '${version}';`);
fs.writeFileSync(swPath, sw, 'utf8');
console.log('air-zh/sw.js cache version bumped:', m[1], '->', version);
