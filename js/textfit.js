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

function truncateToWidth(line, fontSize, maxWidth, measure, force = false) {
  if (!force && measure(line, fontSize) <= maxWidth) return line;
  let trimmed = line;
  while (trimmed.length > 0 && measure(`${trimmed}…`, fontSize) > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed}…`;
}

export function fitText({ text, maxWidth, maxHeight, startFontSize, minFontSize, lineHeightRatio, measure }) {
  let fontSize = startFontSize;
  let lines = wrapWords(text, maxWidth, fontSize, measure);

  while (lines.length * fontSize * lineHeightRatio > maxHeight && fontSize > minFontSize) {
    fontSize = Math.max(minFontSize, fontSize - 2);
    lines = wrapWords(text, maxWidth, fontSize, measure);
  }

  if (lines.length * fontSize * lineHeightRatio <= maxHeight) {
    return {
      fontSize,
      lines: lines.map((line) => truncateToWidth(line, fontSize, maxWidth, measure)),
    };
  }

  const maxLines = Math.max(1, Math.floor(maxHeight / (minFontSize * lineHeightRatio)));
  const kept = lines.slice(0, maxLines);
  kept[kept.length - 1] = truncateToWidth(kept[kept.length - 1], fontSize, maxWidth, measure, true);
  return { fontSize, lines: kept };
}
