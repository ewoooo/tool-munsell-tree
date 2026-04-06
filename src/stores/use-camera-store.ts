import { create } from "zustand";
import type { CameraTarget } from "@/types/munsell";

const INITIAL_POSITION: [number, number, number] = [20, 15, 20];
const INITIAL_LOOKAT: [number, number, number] = [0, 5, 0];
const FOCUS_DISTANCE = 8;

interface CameraStore {
  target: CameraTarget;
  isAnimating: boolean;

  focusOnChip: (position: [number, number, number]) => void;
  focusOnSlice: (hue: number) => void;
  resetView: () => void;
  finishAnimation: () => void;
}

export const useCameraStore = create<CameraStore>((set) => ({
  target: {
    position: INITIAL_POSITION,
    lookAt: INITIAL_LOOKAT,
  },
  isAnimating: false,

  focusOnChip: (chipPosition) => {
    const [cx, cy, cz] = chipPosition;
    const length = Math.sqrt(cx * cx + cz * cz) || 1;
    const dirX = cx / length;
    const dirZ = cz / length;

    set({
      target: {
        position: [
          cx + dirX * FOCUS_DISTANCE,
          cy + 3,
          cz + dirZ * FOCUS_DISTANCE,
        ],
        lookAt: chipPosition,
      },
      isAnimating: true,
    });
  },

  focusOnSlice: (hue) => {
    const angle = (hue / 100) * 2 * Math.PI;
    const distance = 25;
    const camX = Math.cos(angle) * distance;
    const camZ = Math.sin(angle) * distance;

    set({
      target: {
        position: [camX, 5, camZ],
        lookAt: [0, 5, 0],
      },
      isAnimating: true,
    });
  },

  resetView: () => {
    set({
      target: {
        position: INITIAL_POSITION,
        lookAt: INITIAL_LOOKAT,
      },
      isAnimating: true,
    });
  },

  finishAnimation: () => {
    set({ isAnimating: false });
  },
}));
