function wrapWords(text, maxWidth, fontSize, measure) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (measure(candidate, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function fitText({ text, maxWidth, maxHeight, startFontSize, minFontSize, lineHeightRatio, measure }) {
  let fontSize = startFontSize;
  let lines = wrapWords(text, maxWidth, fontSize, measure);

  while (lines.length * fontSize * lineHeightRatio > maxHeight && fontSize > minFontSize) {
    fontSize = Math.max(minFontSize, fontSize - 2);
    lines = wrapWords(text, maxWidth, fontSize, measure);
  }

  if (lines.length * fontSize * lineHeightRatio <= maxHeight) {
    return { fontSize, lines };
  }

  const maxLines = Math.max(1, Math.floor(maxHeight / (minFontSize * lineHeightRatio)));
  const kept = lines.slice(0, maxLines);
  let lastLine = kept[kept.length - 1];
  while (lastLine.length > 0 && measure(`${lastLine}…`, minFontSize) > maxWidth) {
    lastLine = lastLine.slice(0, -1);
  }
  kept[kept.length - 1] = `${lastLine}…`;
  return { fontSize, lines: kept };
}
