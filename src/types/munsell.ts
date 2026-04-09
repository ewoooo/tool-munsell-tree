export interface ColorChip {
  id: string;
  hue: number;
  value: number;
  chroma: number;
  rgb: [number, number, number];
  hsb: { h: number; s: number; b: number };
  position: [number, number, number];
  inGamut: boolean;
}

export interface Selection {
  chipId: string;
  visible: boolean;
}