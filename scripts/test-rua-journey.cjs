/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

function load(file) {
  const exports = {};
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText, { exports });
  return exports;
}

const { methodProgress, methodStep } = load('src/components/rua/journey.ts');
const { methodKey } = load('src/components/rua/world/cameraKeys.ts');

// The final camera state must remain reachable after shortening the track, on phones and desktop.
for (const [viewport, track, sticky, inset] of [[720, 1368, 632, 88], [844, 1477, 756, 88], [900, 1710, 800, 100]]) {
  assert.equal(methodProgress(inset + 100, track, viewport, sticky, inset), 0, 'No progress before pinning');
  assert.equal(methodProgress(inset, track, viewport, sticky, inset), 0, 'The fixed header does not skip the first step');
  const end = inset - (track - sticky);
  assert.equal(methodProgress(end, track, viewport, sticky, inset), 1, 'Reach the end when the sticky panel leaves its track');
  assert.equal(methodProgress(end - 100, track, viewport, sticky, inset), 1, 'Progress is clamped after leaving');
  const reached = new Set();
  let previous = 0;
  for (let y = inset; y >= end - 1; y -= 1) {
    const progress = methodProgress(y, track, viewport, sticky, inset);
    assert.ok(progress >= previous, 'Forward scrolling cannot move the method backwards');
    reached.add(methodStep(progress, 4));
    previous = progress;
  }
  assert.deepEqual([...reached], [1, 2, 3, 4], 'All four steps remain reachable');
  assert.equal(methodStep(methodProgress(inset, track, viewport, sticky, inset), 4), 1, 'Scrolling back restores step one');
  const last = methodKey(methodProgress(end, track, viewport, sticky, inset));
  for (const feature of ['scan', 'grow', 'you', 'pin', 'pedidos']) assert.equal(last[feature], 1, `The final 3D state includes ${feature}`);
}

// Reduced motion and short screens use a natural-height list, without a manufactured scroll distance.
assert.equal(methodProgress(900, 480, 600), 0);
assert.equal(methodProgress(0, 480, 600), 1);
assert.equal(methodProgress(-200, 480, 600), 1);
assert.ok(Number.isFinite(methodProgress(0, 0, 600)), 'Collapsed geometry cannot yield NaN');
assert.equal(methodStep(-1, 4), 1);
assert.equal(methodStep(2, 4), 4);
console.log('Passed: compact desktop/mobile tracks, all four steps, reverse scrolling, static layout and the complete 3D finale.');
