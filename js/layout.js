const TEMPLATE_CONFIGS = {
  A: {
    align: 'left',
    accent: null,
    title: { x: 0.08, yWithSubtitle: 0.32, yCentered: 0.46, maxWidth: 0.84, maxHeight: 0.22 },
    divider: { x: 0.08, y: 0.54, w: 0.5 },
    subtitle: { x: 0.08, y: 0.6, maxWidth: 0.6 },
    author: { x: 0.92, y: 0.9, maxWidth: 0.3, align: 'right' },
  },
  B: {
    align: 'left',
    accent: { type: 'bar-left', x: 0.05, y: 0.3, w: 0.01, h: 0.4 },
    title: { x: 0.12, yWithSubtitle: 0.34, yCentered: 0.46, maxWidth: 0.78, maxHeight: 0.2 },
    divider: null,
    subtitle: { x: 0.12, y: 0.58, maxWidth: 0.6 },
    author: { x: 0.12, y: 0.9, maxWidth: 0.4, align: 'left' },
  },
  C: {
    align: 'center',
    accent: null,
    title: { x: 0.5, yWithSubtitle: 0.42, yCentered: 0.48, maxWidth: 0.8, maxHeight: 0.22 },
    divider: null,
    subtitle: { x: 0.5, y: 0.62, maxWidth: 0.6 },
    author: { x: 0.5, y: 0.12, maxWidth: 0.4, align: 'center' },
  },
  D: {
    align: 'left',
    accent: { type: 'bar-top', x: 0, y: 0, w: 1.0, h: 0.14 },
    title: { x: 0.08, yWithSubtitle: 0.42, yCentered: 0.52, maxWidth: 0.84, maxHeight: 0.2 },
    divider: null,
    subtitle: { x: 0.08, y: 0.64, maxWidth: 0.6 },
    author: { x: 0.92, y: 0.9, maxWidth: 0.3, align: 'right' },
  },
  E: {
    align: 'left',
    accent: { type: 'quote', x: 0.05, y: 0.08, w: 0.15, h: 0.15 },
    title: { x: 0.12, yWithSubtitle: 0.34, yCentered: 0.46, maxWidth: 0.78, maxHeight: 0.2 },
    divider: { x: 0.12, y: 0.54, w: 0.4 },
    subtitle: { x: 0.12, y: 0.6, maxWidth: 0.6 },
    author: { x: 0.92, y: 0.9, maxWidth: 0.3, align: 'right' },
  },
  F: {
    align: 'left',
    accent: { type: 'corner-shape', x: 0.55, y: 0.35, w: 0.45, h: 0.65 },
    title: { x: 0.08, yWithSubtitle: 0.34, yCentered: 0.46, maxWidth: 0.78, maxHeight: 0.2 },
    divider: null,
    subtitle: { x: 0.08, y: 0.58, maxWidth: 0.6 },
    author: { x: 0.92, y: 0.9, maxWidth: 0.3, align: 'right' },
  },
};

export const TEMPLATE_IDS = Object.keys(TEMPLATE_CONFIGS);

export function computeLayout({ templateId, canvasWidth, canvasHeight, hasSubtitle, hasAuthor }) {
  const cfg = TEMPLATE_CONFIGS[templateId];

  const title = {
    x: cfg.title.x * canvasWidth,
    y: (hasSubtitle ? cfg.title.yWithSubtitle : cfg.title.yCentered) * canvasHeight,
    maxWidth: cfg.title.maxWidth * canvasWidth,
    maxHeight: cfg.title.maxHeight * canvasHeight,
    align: cfg.align,
  };

  const divider = hasSubtitle && cfg.divider
    ? { x: cfg.divider.x * canvasWidth, y: cfg.divider.y * canvasHeight, w: cfg.divider.w * canvasWidth }
    : null;

  const subtitle = hasSubtitle
    ? { x: cfg.subtitle.x * canvasWidth, y: cfg.subtitle.y * canvasHeight, maxWidth: cfg.subtitle.maxWidth * canvasWidth, align: cfg.align }
    : null;

  const author = hasAuthor
    ? { x: cfg.author.x * canvasWidth, y: cfg.author.y * canvasHeight, maxWidth: cfg.author.maxWidth * canvasWidth, align: cfg.author.align }
    : null;

  const accent = cfg.accent
    ? { type: cfg.accent.type, x: cfg.accent.x * canvasWidth, y: cfg.accent.y * canvasHeight, w: cfg.accent.w * canvasWidth, h: cfg.accent.h * canvasHeight }
    : null;

  return { accent, title, divider, subtitle, author };
}
