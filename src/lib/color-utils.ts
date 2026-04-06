export function rgbToHsb(
  r: number,
  g: number,
  b: number
): { h: number; s: number; b: number } {
  const r01 = r / 255;
  const g01 = g / 255;
  const b01 = b / 255;

  const max = Math.max(r01, g01, b01);
  const min = Math.min(r01, g01, b01);
  const delta = max - min;

  let h = 0;
  if (delta !== 0) {
    if (max === r01) {
      h = ((g01 - b01) / delta) % 6;
    } else if (max === g01) {
      h = (b01 - r01) / delta + 2;
    } else {
      h = (r01 - g01) / delta + 4;
    }
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }

  const s = max === 0 ? 0 : Math.round((delta / max) * 100);
  const brightness = Math.round(max * 100);

  return { h, s, b: brightness };
}
