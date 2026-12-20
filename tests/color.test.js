import { test } from 'node:test';
import assert from 'node:assert';
import { normalizeHex, getContrastTextColor } from '../js/color.js';

test('normalizeHex accepts 6-digit with and without #', () => {
  assert.strictEqual(normalizeHex('#ffaa00'), '#FFAA00');
  assert.strictEqual(normalizeHex('ffaa00'), '#FFAA00');
});
test('normalizeHex expands 3-digit shorthand', () => {
  assert.strictEqual(normalizeHex('#0f0'), '#00FF00');
});
test('normalizeHex rejects invalid input', () => {
  assert.strictEqual(normalizeHex('red'), null);
  assert.strictEqual(normalizeHex('#12345'), null);
});
test('getContrastTextColor picks black on white, white on black', () => {
  assert.strictEqual(getContrastTextColor('#FFFFFF'), '#000000');
  assert.strictEqual(getContrastTextColor('#000000'), '#FFFFFF');
});
test('getContrastTextColor on reference purple picks white', () => {
  assert.strictEqual(getContrastTextColor('#6C63FF'), '#FFFFFF');
});
