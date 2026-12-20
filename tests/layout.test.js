import { test } from 'node:test';
import assert from 'node:assert';
import { computeLayout, TEMPLATE_IDS } from '../js/layout.js';

test('every template id produces a layout with a title box', () => {
  for (const templateId of TEMPLATE_IDS) {
    const r = computeLayout({ templateId, canvasWidth: 1280, canvasHeight: 720, hasSubtitle: true, hasAuthor: true });
    assert.ok(r.title && typeof r.title.y === 'number');
  }
});

test('template A: title re-centers vertically when subtitle and author are both absent', () => {
  const withBoth = computeLayout({ templateId: 'A', canvasWidth: 1280, canvasHeight: 720, hasSubtitle: true, hasAuthor: true });
  const withNeither = computeLayout({ templateId: 'A', canvasWidth: 1280, canvasHeight: 720, hasSubtitle: false, hasAuthor: false });
  assert.notStrictEqual(withBoth.title.y, withNeither.title.y);
  assert.strictEqual(withNeither.divider, null);
  assert.strictEqual(withNeither.subtitle, null);
});

test('template A: author box omitted when hasAuthor is false', () => {
  const r = computeLayout({ templateId: 'A', canvasWidth: 1280, canvasHeight: 720, hasSubtitle: true, hasAuthor: false });
  assert.strictEqual(r.author, null);
});

test('layout scales proportionally between 16:9 and 1:1', () => {
  const wide = computeLayout({ templateId: 'B', canvasWidth: 1280, canvasHeight: 720, hasSubtitle: true, hasAuthor: true });
  const square = computeLayout({ templateId: 'B', canvasWidth: 1080, canvasHeight: 1080, hasSubtitle: true, hasAuthor: true });
  assert.ok(Math.abs(wide.title.x / 1280 - square.title.x / 1080) < 0.01);
});
