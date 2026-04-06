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

export function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return null;
  const n = parseInt(clean, 16);
  if (isNaN(n)) return null;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function colorDistance(
  a: [number, number, number],
  b: [number, number, number]
): number {
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return dr * dr + dg * dg + db * db;
}
