# Blog Thumbnail Creator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A static, no-login, single-page site where a user picks a background color, picks one of 6 thumbnail templates, enters title (required) / subtitle (optional) / author (optional), picks 16:9 or 1:1, and downloads a PNG — deployable to Vercel as a static site with zero server code.

**Architecture:** Plain HTML + CSS + vanilla JS ES modules, no bundler, no framework. A `<canvas>` is the live preview; the same draw pipeline produces the downloaded PNG via `canvas.toBlob`. Pure logic (hex validation, contrast color, text fitting, per-template layout math) lives in standalone ES modules testable with Node's built-in test runner (`node --test`) using injected fakes — no DOM/canvas needed in tests. The actual `ctx.fillRect`/`ctx.fillText` drawing calls are a thin consumer of that pure layout data and are verified manually in-browser, not unit tested.

**Tech Stack:** Vanilla JS (ES modules), HTML5 Canvas 2D API, Pretendard (self-hosted woff2), Node built-in test runner for unit tests, Vercel static hosting.

**Spec:** `docs/specs/2026-12-20-blog-thumbnail-creator-design.md`

## Global Constraints

- No login, no accounts, no storage of any kind.
- No background image upload — color only (preset swatch or hex).
- No server, no DB, no API endpoints — fully client-side.
- Must be plain static files (HTML/CSS/JS) deployable to Vercel with no build step.
- No paid external services or anything that incurs server cost.
- Font is Pretendard (self-hosted, not CDN-linked).
- All 6 templates must share one drawing pipeline driven by per-template config data — no per-template branching duplicated 6 times (this is an explicit anti-goal in the spec).
- Title is required: empty title disables the download button. Subtitle/author are optional and may be blank at download time.

## Review Focus

- Malformed hex typed into the color field (e.g. `"red"`, `"12345"`, no `#`) — must not crash the preview; must fall back to the last valid color. Covered in Task 2.
- A very long author nickname in its fixed-width corner slot — must truncate with an ellipsis instead of overflowing the canvas edge. Covered in Task 3/Task 5.
- Title present with subtitle and author both blank — layout must re-center the title instead of leaving dead space. Covered in Task 4.
- Switching between 16:9 and 1:1 after text is already typed — existing input must be preserved and reflowed at the new canvas size, not reset. Covered in Task 6.
- Typing a hex value after clicking a preset swatch (and vice versa) — the later action must win; the UI must not show a swatch as "selected" while a different hex is actually active. Covered in Task 7.

---

## File Structure

```
index.html              # form controls + <canvas> preview
css/style.css            # page layout, @font-face for Pretendard
fonts/Pretendard-Regular.woff2
fonts/Pretendard-Bold.woff2
js/color.js               # hex validate/normalize, presets, contrast color
js/textfit.js             # wrap / shrink / truncate text to a box
js/layout.js               # per-template layout math (pure, no ctx)
js/templates-config.js     # the 6 template config objects
js/render.js                # draws one frame onto a canvas 2D context
js/sizes.js                  # ratio -> pixel dimensions
js/main.js                    # DOM wiring, state, redraw, download
tests/color.test.js
tests/textfit.test.js
tests/layout.test.js
tests/sizes.test.js
package.json              # {"type":"module"}, "test": "node --test tests/"
vercel.json               # pin static, no build step
```

---

### Task 1: Static scaffold, fonts, Vercel config

**Files:**
- Create: `index.html`, `css/style.css`
- Create: `fonts/Pretendard-Regular.woff2`, `fonts/Pretendard-Bold.woff2`
- Create: `package.json`, `vercel.json`

**Interfaces:**
- Produces: a page with a `<canvas id="preview">`, inputs `#title`, `#subtitle`, `#author`, a hex field `#bgHex`, a preset-swatch container `#presets`, a template-picker container `#templates`, a ratio toggle `#ratio169`/`#ratio11`, and a `#download` button — these exact IDs are what Task 7 wires up.
- Consumes: nothing.

- [ ] **Step 1: Download Pretendard woff2 files**

Download `Pretendard-Regular.woff2` and `Pretendard-Bold.woff2` from the official Pretendard release (github.com/orioncactus/pretendard, `dist/web/static/woff2/`) into `fonts/`.

- [ ] **Step 2: Write `index.html`**

A form with the inputs/containers listed in Interfaces above, plus a `<canvas id="preview">`. Load `css/style.css` and `<script type="module" src="js/main.js">`.

- [ ] **Step 3: Write `css/style.css`**

`@font-face` for Pretendard Regular (400) and Bold (700) pointing at the two woff2 files. Basic flex layout: form controls on one side, canvas preview on the other.

- [ ] **Step 4: Write `package.json`**

```json
{ "type": "module", "scripts": { "test": "node --test tests/" } }
```

- [ ] **Step 5: Write `vercel.json`**

Pin a static deploy with no build command:

```json
{ "buildCommand": null, "outputDirectory": "." }
```

- [ ] **Step 6: Manual check**

Open `index.html` directly in a browser. Confirm the form controls and an empty canvas render, and in devtools confirm both Pretendard weights load (Network tab, no 404s).

- [ ] **Step 7: Commit**

```bash
git add index.html css fonts package.json vercel.json
git commit -m "feat: static scaffold with Pretendard and Vercel config"
```

---

### Task 2: Color utilities

**Files:**
- Create: `js/color.js`
- Test: `tests/color.test.js`

**Interfaces:**
- Produces:
  - `export const PRESET_COLORS` — exactly `["#6C63FF", "#FF6B6B", "#FFA94D", "#FFD43B", "#51CF66", "#22B8CF", "#339AF0", "#212529"]`
  - `export function normalizeHex(input: string): string | null` — returns a canonical `#RRGGBB` uppercase string, or `null` if `input` isn't a valid 3- or 6-digit hex color (with or without leading `#`).
  - `export function getContrastTextColor(hex: string): '#000000' | '#FFFFFF'` — using luma `(0.299*R + 0.587*G + 0.114*B) / 255`; returns `'#000000'` when luma `> 0.6`, else `'#FFFFFF'`. Input is assumed already normalized.
- Consumes: nothing.

- [ ] **Step 1: Write failing tests**

```js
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
```

- [ ] **Step 2: Run tests, verify they fail**

Run: `node --test tests/color.test.js`
Expected: FAIL (module doesn't exist yet)

- [ ] **Step 3: Implement `js/color.js`**

- [ ] **Step 4: Run tests, verify they pass**

Run: `node --test tests/color.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add js/color.js tests/color.test.js
git commit -m "feat: color validation and contrast utilities"
```

---

### Task 3: Text fitting utility

**Files:**
- Create: `js/textfit.js`
- Test: `tests/textfit.test.js`

**Interfaces:**
- Produces: `export function fitText({ text, maxWidth, maxHeight, startFontSize, minFontSize, lineHeightRatio, measure }): { fontSize: number, lines: string[] }`. `measure(text: string, fontSize: number): number` is injected (returns pixel width) so this is testable without a real canvas.
- Consumes: nothing.

- [ ] **Step 1: Write failing tests**

Use a fake `measure` of `(text, size) => text.length * size * 0.6` (monospace stand-in) for all cases.

```js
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
```

- [ ] **Step 2: Run tests, verify they fail**

Run: `node --test tests/textfit.test.js`
Expected: FAIL (module doesn't exist yet)

- [ ] **Step 3: Implement `js/textfit.js`**

Algorithm: greedily wrap words into lines at `startFontSize` using `measure`; if `lines.length * startFontSize * lineHeightRatio <= maxHeight`, return. Otherwise step `fontSize` down (e.g. by 2px) toward `minFontSize`, re-wrapping each time, until it fits. If still overflowing at `minFontSize`, keep only as many lines as fit (`Math.floor(maxHeight / (minFontSize * lineHeightRatio))`), then trim the last kept line character-by-character (re-wrapping the remainder back onto it) until `measure(line + '…', minFontSize) <= maxWidth`, and append `'…'`.

- [ ] **Step 4: Run tests, verify they pass**

Run: `node --test tests/textfit.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add js/textfit.js tests/textfit.test.js
git commit -m "feat: text wrap/shrink/truncate fitting utility"
```

---

### Task 4: Per-template layout math

**Files:**
- Create: `js/layout.js`
- Test: `tests/layout.test.js`

**Interfaces:**
- Consumes: nothing directly (pure geometry; templates passed in as plain config objects by the caller in Task 5/7 — this task defines the shape of that config and the function that reads it).
- Produces:
  - `export const TEMPLATE_IDS = ['A','B','C','D','E','F']`
  - `export function computeLayout({ templateId, canvasWidth, canvasHeight, hasSubtitle, hasAuthor }): LayoutResult` where `LayoutResult` is a plain object with boxes for the parts each template needs, at minimum: `{ accent: {type, x, y, w, h} | null, title: {x, y, maxWidth, maxHeight, align}, divider: {x, y, w} | null, subtitle: {x, y, maxWidth, align} | null, author: {x, y, maxWidth, align} | null }`. All numbers are absolute pixels for the given `canvasWidth`/`canvasHeight` (templates store fractional positions internally and multiply by the passed canvas size, so 16:9 and 1:1 share the same template definitions).
  - Each of the 6 `TEMPLATE_IDS` must have an internal config entry in this file (fractional positions per the 6 structures already decided in the spec: A divider+bottom-right author, B left bar, C centered + top author, D top bar, E quote accent, F corner shape).

- [ ] **Step 1: Write failing tests**

```js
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
```

- [ ] **Step 2: Run tests, verify they fail**

Run: `node --test tests/layout.test.js`
Expected: FAIL (module doesn't exist yet)

- [ ] **Step 3: Implement `js/layout.js`**

Each template's internal config stores positions/sizes as fractions of canvas width/height (e.g. title block starts at `x: 0.08`); `computeLayout` multiplies by the passed `canvasWidth`/`canvasHeight`, and when `hasSubtitle`/`hasAuthor` is false, nulls that box out and shifts `title.y` toward vertical center of the space the hidden boxes would have used.

- [ ] **Step 4: Run tests, verify they pass**

Run: `node --test tests/layout.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add js/layout.js tests/layout.test.js
git commit -m "feat: shared per-template layout math for 6 templates"
```

---

### Task 5: Render pipeline (canvas drawing)

**Files:**
- Create: `js/render.js`

**Interfaces:**
- Consumes: `computeLayout` from `js/layout.js` (Task 4), `normalizeHex`/`getContrastTextColor` from `js/color.js` (Task 2), `fitText` from `js/textfit.js` (Task 3).
- Produces: `export function renderThumbnail(ctx: CanvasRenderingContext2D, { templateId, canvasWidth, canvasHeight, bgHex, title, subtitle, author }): void` — fills background, computes contrast color via `getContrastTextColor`, gets the layout via `computeLayout`, draws (in order) the accent element (same contrast color at reduced opacity, e.g. 0.3) if present, title (fit via `fitText`, using `ctx.measureText` as the injected `measure`), divider line if present, subtitle if present, author if present (single line, fit/truncated the same way as title using `fitText` with `maxHeight` equal to one line).

- [ ] **Step 1: Implement `js/render.js`**

One function, draws in the order listed above using 2D context calls (`fillRect`, `fillText`, `moveTo`/`lineTo`/`stroke`). `accent.type` switches between `'bar-left'`, `'bar-top'`, `'quote'`, `'corner-shape'`, `'none'` (set per template in Task 4) to pick which shape to draw.

- [ ] **Step 2: Manual check**

Create a scratch HTML page (or temporarily wire `index.html`) that calls `renderThumbnail` once per template ID with sample title/subtitle/author text on a `1280x720` canvas, with a plain background color set, and visually confirm against the 6 structures from the spec (A divider+author bottom-right, B left bar, C centered+top author, D top bar, E quote accent, F corner shape) — no accidental shared mutable state between calls.

- [ ] **Step 3: Commit**

```bash
git add js/render.js
git commit -m "feat: canvas render pipeline consuming layout/color/textfit"
```

---

### Task 6: Canvas sizing and PNG export

**Files:**
- Create: `js/sizes.js`
- Test: `tests/sizes.test.js`

**Interfaces:**
- Produces:
  - `export function getCanvasDimensions(ratio: '16:9' | '1:1'): { width: number, height: number }` — `'16:9'` → `{ width: 1280, height: 720 }`, `'1:1'` → `{ width: 1080, height: 1080 }`.
  - `export function downloadCanvasAsPng(canvas: HTMLCanvasElement): void` — calls `canvas.toBlob`, creates an `<a>` with `download="thumbnail-" + Date.now() + ".png"`, clicks it, revokes the object URL.
- Consumes: nothing.

- [ ] **Step 1: Write failing test for `getCanvasDimensions`**

```js
import { test } from 'node:test';
import assert from 'node:assert';
import { getCanvasDimensions } from '../js/sizes.js';

test('16:9 maps to 1280x720', () => {
  assert.deepStrictEqual(getCanvasDimensions('16:9'), { width: 1280, height: 720 });
});
test('1:1 maps to 1080x1080', () => {
  assert.deepStrictEqual(getCanvasDimensions('1:1'), { width: 1080, height: 1080 });
});
```

- [ ] **Step 2: Run test, verify it fails**

Run: `node --test tests/sizes.test.js`
Expected: FAIL (module doesn't exist yet)

- [ ] **Step 3: Implement `js/sizes.js`**

`downloadCanvasAsPng` has no automated test (needs a real DOM/canvas); it's exercised manually in Task 7.

- [ ] **Step 4: Run test, verify it passes**

Run: `node --test tests/sizes.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add js/sizes.js tests/sizes.test.js
git commit -m "feat: canvas dimension lookup and PNG download helper"
```

---

### Task 7: App wiring (state, form, live preview, validation, download)

**Files:**
- Create: `js/templates-config.js` (the 6 `TEMPLATE_IDS` paired with a display label, used to render the template-picker buttons — distinct from the fractional geometry already defined inside `js/layout.js`)
- Create: `js/main.js`
- Modify: `index.html:` (wire the IDs from Task 1 if any need adjusting once real wiring is written)

**Interfaces:**
- Consumes: `PRESET_COLORS`, `normalizeHex` from `js/color.js`; `TEMPLATE_IDS` from `js/layout.js`; `getCanvasDimensions`, `downloadCanvasAsPng` from `js/sizes.js`; `renderThumbnail` from `js/render.js`.
- Produces: the wired, working page. Nothing downstream consumes this.

- [ ] **Step 1: Implement state + redraw in `js/main.js`**

A single `state` object: `{ title, subtitle, author, bgHex, templateId, ratio }`, defaulted to the first preset color, template `'A'`, ratio `'16:9'`. A `redraw()` function sets canvas width/height from `getCanvasDimensions(state.ratio)` and calls `renderThumbnail(ctx, { ...state, canvasWidth, canvasHeight, bgHex: normalizeHex(state.bgHex) ?? lastValidHex })`, keeping a `lastValidHex` fallback so a malformed hex never crashes the preview.

- [ ] **Step 2: Wire inputs**

Title/subtitle/author inputs call `redraw()` on `input` events. Preset swatch buttons (rendered from `PRESET_COLORS`) set `state.bgHex` and sync the hex text field; typing in the hex field re-validates via `normalizeHex` and, if valid, clears any "selected" swatch highlight (since the two controls must never disagree, per Review Focus). Template buttons (rendered from `TEMPLATE_IDS`) and the ratio toggle set `state.templateId`/`state.ratio` and call `redraw()`.

- [ ] **Step 3: Wire required-title validation**

On every `redraw()`, disable `#download` when `state.title.trim() === ''`, enabled otherwise.

- [ ] **Step 4: Wire download**

`#download` click calls `downloadCanvasAsPng(canvas)`.

- [ ] **Step 5: Wait for Pretendard before first draw**

Call `document.fonts.ready.then(() => redraw())` on load (and call `redraw()` immediately too, so the first paint isn't blank while fonts load).

- [ ] **Step 6: Manual end-to-end check in browser**

Start any static file server (e.g. `npx serve .`) and in a real browser: type a title only (confirm download enabled, layout centered); add subtitle/author (confirm re-layout); try an invalid hex like `zzzzzz` (confirm preview keeps last valid color, doesn't throw); click a preset then type a different hex (confirm swatch highlight clears); switch 16:9 ↔ 1:1 with text already entered (confirm text persists and reflows); click through all 6 templates; download a PNG and open it to confirm it matches the preview.

- [ ] **Step 7: Commit**

```bash
git add js/templates-config.js js/main.js index.html
git commit -m "feat: wire form state, live preview, validation, and PNG download"
```
