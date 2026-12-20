import { computeLayout } from './layout.js';
import { getContrastTextColor } from './color.js';
import { fitText } from './textfit.js';

const LINE_HEIGHT_RATIO = 1.3;
const ACCENT_OPACITY = 0.3;

function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function drawAccent(ctx, accent, color) {
  if (!accent) return;
  ctx.save();
  ctx.fillStyle = hexToRgba(color, ACCENT_OPACITY);
  switch (accent.type) {
    case 'bar-left':
    case 'bar-top':
      ctx.fillRect(accent.x, accent.y, accent.w, accent.h);
      break;
    case 'quote':
      ctx.font = `900 ${accent.h}px Pretendard`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('“', accent.x, accent.y);
      break;
    case 'corner-shape':
      ctx.beginPath();
      ctx.moveTo(accent.x + accent.w, accent.y);
      ctx.lineTo(accent.x + accent.w, accent.y + accent.h);
      ctx.arcTo(accent.x, accent.y + accent.h, accent.x, accent.y, accent.w);
      ctx.closePath();
      ctx.fill();
      break;
    default:
      break;
  }
  ctx.restore();
}

function drawFittedText(ctx, text, box, { fontWeight, startFontSize, minFontSize, color, maxHeight }) {
  if (!text) return;

  const measure = (candidate, fontSize) => {
    ctx.font = `${fontWeight} ${fontSize}px Pretendard`;
    return ctx.measureText(candidate).width;
  };

  const { fontSize, lines } = fitText({
    text,
    maxWidth: box.maxWidth,
    maxHeight,
    startFontSize,
    minFontSize,
    lineHeightRatio: LINE_HEIGHT_RATIO,
    measure,
  });

  ctx.font = `${fontWeight} ${fontSize}px Pretendard`;
  ctx.fillStyle = color;
  ctx.textAlign = box.align;
  ctx.textBaseline = 'top';

  lines.forEach((line, i) => {
    ctx.fillText(line, box.x, box.y + i * fontSize * LINE_HEIGHT_RATIO);
  });
}

export function renderThumbnail(ctx, { templateId, canvasWidth, canvasHeight, bgHex, title, subtitle, author }) {
  const textColor = getContrastTextColor(bgHex);
  const layout = computeLayout({
    templateId,
    canvasWidth,
    canvasHeight,
    hasSubtitle: Boolean(subtitle),
    hasAuthor: Boolean(author),
  });

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  drawAccent(ctx, layout.accent, textColor);

  drawFittedText(ctx, title, layout.title, {
    fontWeight: 700,
    startFontSize: canvasHeight * 0.09,
    minFontSize: canvasHeight * 0.035,
    color: textColor,
    maxHeight: layout.title.maxHeight,
  });

  if (layout.divider) {
    ctx.save();
    ctx.strokeStyle = textColor;
    ctx.lineWidth = canvasHeight * 0.004;
    ctx.beginPath();
    ctx.moveTo(layout.divider.x, layout.divider.y);
    ctx.lineTo(layout.divider.x + layout.divider.w, layout.divider.y);
    ctx.stroke();
    ctx.restore();
  }

  if (layout.subtitle) {
    const subtitleFontSize = canvasHeight * 0.04;
    drawFittedText(ctx, subtitle, layout.subtitle, {
      fontWeight: 400,
      startFontSize: subtitleFontSize,
      minFontSize: subtitleFontSize,
      color: textColor,
      maxHeight: subtitleFontSize * LINE_HEIGHT_RATIO,
    });
  }

  if (layout.author) {
    const authorFontSize = canvasHeight * 0.028;
    drawFittedText(ctx, author, layout.author, {
      fontWeight: 400,
      startFontSize: authorFontSize,
      minFontSize: authorFontSize,
      color: textColor,
      maxHeight: authorFontSize * LINE_HEIGHT_RATIO,
    });
  }
}
