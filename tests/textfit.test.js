import { test } from 'node:test';
import assert from 'node:assert';
import { fitText } from '../js/textfit.js';

const measure = (text, size) => text.length * size * 0.6;

test('short text fits on one line at startFontSize', () => {
  const r = fitText({ text: 'Hi', maxWidth: 1000, maxHeight: 1000, startFontSize: 48, minFontSize: 24, lineHeightRatio: 1.3, measure });
  assert.strictEqual(r.fontSize, 48);
  assert.deepStrictEqual(r.lines, ['Hi']);
});

test('long text wraps into multiple lines at startFontSize when height allows', () => {
  const r = fitText({ text: 'one two three four five', maxWidth: 150, maxHeight: 1000, startFontSize: 20, minFontSize: 10, lineHeightRatio: 1.3, measure });
  assert.ok(r.lines.length > 1);
  assert.strictEqual(r.fontSize, 20);
});

test('shrinks font size when wrapped lines exceed maxHeight at startFontSize', () => {
  const r = fitText({ text: 'one two three four five six seven', maxWidth: 150, maxHeight: 60, startFontSize: 40, minFontSize: 10, lineHeightRatio: 1.3, measure });
  assert.ok(r.fontSize < 40);
});

test('truncates last line with ellipsis when still overflowing at minFontSize', () => {
  const longText = Array(50).fill('word').join(' ');
  const r = fitText({ text: longText, maxWidth: 100, maxHeight: 30, startFontSize: 40, minFontSize: 10, lineHeightRatio: 1.3, measure });
  assert.strictEqual(r.fontSize, 10);
  assert.ok(r.lines[r.lines.length - 1].endsWith('…'));
});

test('truncates a single unbreakable token that overflows maxWidth', () => {
  const r = fitText({ text: 'superlongnicknamethatwillneverfit', maxWidth: 100, maxHeight: 26, startFontSize: 20, minFontSize: 20, lineHeightRatio: 1.3, measure });
  assert.strictEqual(r.lines.length, 1);
  assert.ok(r.lines[0].endsWith('…'));
  assert.ok(measure(r.lines[0], r.fontSize) <= 100);
});
