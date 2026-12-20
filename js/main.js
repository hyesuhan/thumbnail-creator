import { PRESET_COLORS, normalizeHex } from './color.js';
import { TEMPLATE_IDS } from './layout.js';
import { TEMPLATE_LABELS } from './templates-config.js';
import { getCanvasDimensions, downloadCanvasAsPng } from './sizes.js';
import { renderThumbnail } from './render.js';

const canvas = document.getElementById('preview');
const ctx = canvas.getContext('2d');

const titleInput = document.getElementById('title');
const subtitleInput = document.getElementById('subtitle');
const authorInput = document.getElementById('author');
const bgHexInput = document.getElementById('bgHex');
const presetsContainer = document.getElementById('presets');
const templatesContainer = document.getElementById('templates');
const ratio169Btn = document.getElementById('ratio169');
const ratio11Btn = document.getElementById('ratio11');
const downloadBtn = document.getElementById('download');
const titleHint = document.getElementById('titleHint');

const state = {
  title: '',
  subtitle: '',
  author: '',
  bgHex: PRESET_COLORS[0],
  templateId: 'A',
  ratio: '16:9',
};

let lastValidHex = state.bgHex;

function redraw() {
  const { width, height } = getCanvasDimensions(state.ratio);
  canvas.width = width;
  canvas.height = height;

  const normalized = normalizeHex(state.bgHex);
  if (normalized) lastValidHex = normalized;

  renderThumbnail(ctx, {
    templateId: state.templateId,
    canvasWidth: width,
    canvasHeight: height,
    bgHex: normalized ?? lastValidHex,
    title: state.title,
    subtitle: state.subtitle,
    author: state.author,
  });

  const titleEmpty = state.title.trim() === '';
  downloadBtn.disabled = titleEmpty;
  titleHint.classList.toggle('visible', titleEmpty);
  syncPresetHighlight();
}

function syncPresetHighlight() {
  const normalized = normalizeHex(state.bgHex);
  [...presetsContainer.children].forEach((btn) => {
    btn.classList.toggle('selected', normalized !== null && btn.dataset.color === normalized);
  });
}

function syncTemplateHighlight() {
  [...templatesContainer.children].forEach((btn) => {
    btn.classList.toggle('selected', btn.dataset.templateId === state.templateId);
  });
}

function syncRatioHighlight() {
  ratio169Btn.classList.toggle('selected', state.ratio === '16:9');
  ratio11Btn.classList.toggle('selected', state.ratio === '1:1');
}

function renderPresets() {
  presetsContainer.innerHTML = '';
  for (const color of PRESET_COLORS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch';
    btn.style.background = color;
    btn.dataset.color = color;
    btn.addEventListener('click', () => {
      state.bgHex = color;
      bgHexInput.value = color;
      redraw();
    });
    presetsContainer.appendChild(btn);
  }
}

function renderTemplates() {
  templatesContainer.innerHTML = '';
  for (const templateId of TEMPLATE_IDS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = TEMPLATE_LABELS[templateId];
    btn.dataset.templateId = templateId;
    btn.addEventListener('click', () => {
      state.templateId = templateId;
      syncTemplateHighlight();
      redraw();
    });
    templatesContainer.appendChild(btn);
  }
  syncTemplateHighlight();
}

titleInput.addEventListener('input', () => {
  state.title = titleInput.value;
  redraw();
});
subtitleInput.addEventListener('input', () => {
  state.subtitle = subtitleInput.value;
  redraw();
});
authorInput.addEventListener('input', () => {
  state.author = authorInput.value;
  redraw();
});

bgHexInput.addEventListener('input', () => {
  state.bgHex = bgHexInput.value;
  redraw();
});

ratio169Btn.addEventListener('click', () => {
  state.ratio = '16:9';
  syncRatioHighlight();
  redraw();
});
ratio11Btn.addEventListener('click', () => {
  state.ratio = '1:1';
  syncRatioHighlight();
  redraw();
});

downloadBtn.addEventListener('click', () => {
  downloadCanvasAsPng(canvas);
});

bgHexInput.value = state.bgHex;
renderPresets();
renderTemplates();
syncRatioHighlight();
redraw();
document.fonts.ready.then(() => redraw());
