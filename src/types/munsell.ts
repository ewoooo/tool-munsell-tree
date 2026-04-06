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

export interface CameraTarget {
  position: [number, number, number];
  lookAt: [number, number, number];
}
