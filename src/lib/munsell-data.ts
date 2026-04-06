import { munsellToRgb255 } from "munsell";
import { rgbToHsb } from "./color-utils";
import type { ColorChip } from "@/types/munsell";

const HUE_NAMES = [
  "R", "YR", "Y", "GY", "G", "BG", "B", "PB", "P", "RP",
];
const HUE_STEPS = [2.5, 5, 7.5, 10];
const VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const CHROMAS = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20];

export function munsellHueToAngle(hue: number): number {
  return (hue / 100) * 360;
}

function munsellHueToNumber(step: number, hueName: string): number {
  const index = HUE_NAMES.indexOf(hueName);
  return index * 10 + step;
}

export type ViewMode = "munsell" | "hsb";

export function generateChips(mode: ViewMode = "munsell"): ColorChip[] {
  const chips: ColorChip[] = [];
  const clamp = (v: number) => Math.round(Math.min(255, Math.max(0, v)));

  for (const hueName of HUE_NAMES) {
    for (const step of HUE_STEPS) {
      for (const value of VALUES) {
        for (const chroma of CHROMAS) {
          const munsellStr = `${step}${hueName} ${value}/${chroma}`;

          let rgb: [number, number, number];
          try {
            const result = munsellToRgb255(munsellStr, false);
            const [r, g, b] = result;
            if (mode === "munsell") {
              if (r < 0 || r > 255 || g < 0 || g > 255 || b < 0 || b > 255) {
                continue;
              }
              rgb = [Math.round(r), Math.round(g), Math.round(b)];
            } else {
              rgb = [clamp(r), clamp(g), clamp(b)];
            }
          } catch {
            continue;
          }

          const hueNumber = munsellHueToNumber(step, hueName);
          const angle = (hueNumber / 100) * 2 * Math.PI;

          const x = chroma * Math.cos(angle);
          const z = chroma * Math.sin(angle);
          const y = value;

          chips.push({
            id: `${step}${hueName}-${value}-${chroma}`,
            hue: hueNumber,
            value,
            chroma,
            rgb,
            hsb: rgbToHsb(rgb[0], rgb[1], rgb[2]),
            position: [x, y, z],
          });
        }
      }
    }
  }

  return chips;
}
