import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseColor, toHex, toOklch } from './color.mjs';

test('parseColor reads hex, rgb() and rgba()', () => {
  assert.deepEqual(parseColor('#0c1218'), { r: 12, g: 18, b: 24, a: 1 });
  assert.deepEqual(parseColor('rgb(12, 18, 24)'), { r: 12, g: 18, b: 24, a: 1 });
  assert.deepEqual(parseColor('rgba(12, 18, 24, 0.08)'), { r: 12, g: 18, b: 24, a: 0.08 });
  assert.equal(parseColor('rgba(0, 0, 0, 0)').a, 0);
});

test('parseColor rejects malformed values', () => {
  for (const value of ['#fff', 'red', 'rgba(0, 0, 0, .)', 'rgba(0, 0, 0, 1.2.3)', 'rgb(256, 0, 0)'])
    assert.throws(() => parseColor(value), /Unsupported color value/, value);
});

test('toHex drops alpha and pads', () => {
  assert.equal(toHex(parseColor('rgba(12, 0, 255, 0.5)')), '#0C00FF');
});

test('toOklch matches known references', () => {
  assert.equal(toOklch('#FFFFFF'), 'oklch(100% 0 0)');
  assert.equal(toOklch('#000000'), 'oklch(0% 0 0)');
  assert.match(toOklch('#FF0000'), /^oklch\(62\.8% 0\.2577 29\.23\)$/);
  assert.match(toOklch('rgba(0, 0, 0, 0.4)'), / \/ 0\.4\)$/);
});
