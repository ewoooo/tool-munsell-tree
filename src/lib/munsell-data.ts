import { munsellToRgb255 } from "munsell";
import { rgbToHsb } from "./color-utils";
import type { ColorChip } from "@/types/munsell";

const HUE_NAMES = [
  "R", "YR", "Y", "GY", "G", "BG", "B", "PB", "P", "RP",
];
const HUE_STEPS = [2, 4, 6, 8, 10];
const VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const CHROMAS = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];

export function munsellHueToAngle(hue: number): number {
  return (hue / 100) * 360;
}

function munsellHueToNumber(step: number, hueName: string): number {
  const index = HUE_NAMES.indexOf(hueName);
  return index * 10 + step;
}

export type ViewMode = "munsell" | "hsb";

const clamp = (v: number) => Math.round(Math.min(255, Math.max(0, v)));

export function generateChips(): ColorChip[] {
  const chips: ColorChip[] = [];

  // Neutral axis (N1–N9, chroma=0)
  for (const value of VALUES) {
    const gray = Math.round((value / 10) * 255);
    const rgb: [number, number, number] = [gray, gray, gray];
    chips.push({
      id: `N-${value}-0`,
      hue: 0,
      value,
      chroma: 0,
      rgb,
      hsb: rgbToHsb(gray, gray, gray),
      position: [0, value * 2, 0],
      inGamut: true,
    });
  }

  for (const hueName of HUE_NAMES) {
    for (const step of HUE_STEPS) {
      for (const value of VALUES) {
        for (const chroma of CHROMAS) {
          const munsellStr = `${step}${hueName} ${value}/${chroma}`;

          try {
            const result = munsellToRgb255(munsellStr, false);
            const [r, g, b] = result;
            const inGamut =
              r >= 0 && r <= 255 && g >= 0 && g <= 255 && b >= 0 && b <= 255;
            const rgb: [number, number, number] = [
              clamp(r),
              clamp(g),
              clamp(b),
            ];

            const hueNumber = munsellHueToNumber(step, hueName);
            const angle = (hueNumber / 100) * 2 * Math.PI;

            chips.push({
              id: `${step}${hueName}-${value}-${chroma}`,
              hue: hueNumber,
              value,
              chroma,
              rgb,
              hsb: rgbToHsb(rgb[0], rgb[1], rgb[2]),
              position: [Math.pow(chroma, 0.6) * 4.2 * Math.cos(angle), value * 2, Math.pow(chroma, 0.6) * 4.2 * Math.sin(angle)],
              inGamut,
            });
          } catch {
            continue;
          }
        }
      }
    }
  }

  return chips;
}
