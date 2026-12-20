const DIMENSIONS = {
  '16:9': { width: 1280, height: 720 },
  '1:1': { width: 1080, height: 1080 },
};

export function getCanvasDimensions(ratio) {
  return DIMENSIONS[ratio];
}

export function downloadCanvasAsPng(canvas) {
  canvas.toBlob((blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `thumbnail-${Date.now()}.png`;
    a.click();
    URL.revokeObjectURL(url);
  }, 'image/png');
}
