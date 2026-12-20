import { test } from 'node:test';
import assert from 'node:assert';
import { getCanvasDimensions } from '../js/sizes.js';

test('16:9 maps to 1280x720', () => {
  assert.deepStrictEqual(getCanvasDimensions('16:9'), { width: 1280, height: 720 });
});
test('1:1 maps to 1080x1080', () => {
  assert.deepStrictEqual(getCanvasDimensions('1:1'), { width: 1080, height: 1080 });
});
