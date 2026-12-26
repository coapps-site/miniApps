#!/usr/bin/env node
// Minimal pre-deploy regression gate: every engine page's inline <script> blocks must at least
// parse as valid JavaScript. This catches a broken edit (mismatched braces, a typo introduced
// while patching a calc function, etc.) before it reaches Pages, rather than relying on someone
// remembering to check by hand. It is not a calculation-acceptance suite -- it proves the code
// still parses, not that any formula is still correct -- but it is a real, cheap gate where none
// existed before.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const files = [
  'en/index.html', 'air-zh/index.html',
  'rsa-engine/index.html', 'rsa-engine/index-zh.html', 'rsa-engine/complex.html', 'rsa-engine/complex-zh.html',
  'air-flow/index.html', 'air-flow/index-zh.html',
  'air-network/index.html', 'air-network/index-zh.html',
  'service-fluid/index.html', 'service-fluid/index-zh.html',
  'particle-model/index.html', 'particle-model/index-zh.html',
  'ahu-report/index.html', 'ahu-report/index-zh.html', 'ahu-report/outdoor.html', 'ahu-report/outdoor-zh.html',
  'impact-assessment/index.html', 'impact-assessment/index-zh.html'
];

let failures = 0;
for (const rel of files) {
  const file = path.join(ROOT, rel);
  if (!fs.existsSync(file)) { console.error('MISSING:', rel); failures++; continue; }
  const html = fs.readFileSync(file, 'utf8');
  const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  if (!blocks.length) { console.error('NO <script> BLOCK FOUND:', rel); failures++; continue; }
  for (const [, code] of blocks) {
    try {
      new Function(code);
    } catch (e) {
      console.error('SYNTAX ERROR in', rel + ':', e.message);
      failures++;
    }
  }
}

if (failures) {
  console.error(`\n${failures} check(s) failed.`);
  process.exit(1);
}
console.log(`All ${files.length} engine files parse cleanly.`);
