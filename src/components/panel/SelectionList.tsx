import { useMemo } from "react";
import { useMunsellStore } from "@/stores/use-munsell-store";
import { useCameraStore } from "@/stores/use-camera-store";

function EyeOpen() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M8 3.5C4.5 3.5 1.5 8 1.5 8s3 4.5 6.5 4.5S14.5 8 14.5 8s-3-4.5-6.5-4.5z"
        stroke="#888"
        strokeWidth="1.2"
      />
      <circle cx="8" cy="8" r="2" stroke="#888" strokeWidth="1.2" />
    </svg>
  );
}

function EyeClosed() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M8 3.5C4.5 3.5 1.5 8 1.5 8s3 4.5 6.5 4.5S14.5 8 14.5 8s-3-4.5-6.5-4.5z"
        stroke="#555"
        strokeWidth="1.2"
      />
      <line x1="3" y1="3" x2="13" y2="13" stroke="#555" strokeWidth="1.2" />
    </svg>
  );
}

export default function SelectionList() {
  const chips = useMunsellStore((s) => s.chips);
  const selections = useMunsellStore((s) => s.selections);
  const activeChipId = useMunsellStore((s) => s.activeChipId);
  const focusMode = useMunsellStore((s) => s.focusMode);
  const toggleVisibility = useMunsellStore((s) => s.toggleVisibility);
  const toggleFocusMode = useMunsellStore((s) => s.toggleFocusMode);
  const deselectChip = useMunsellStore((s) => s.deselectChip);
  const focusOnChip = useCameraStore((s) => s.focusOnChip);

  const chipMap = useMemo(
    () => new Map(chips.map((c) => [c.id, c])),
    [chips]
  );

  if (selections.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center rounded-lg bg-[#161616] p-4">
        <span className="text-xs text-neutral-600">
          3D 뷰에서 색상을 클릭하세요
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden rounded-lg bg-[#161616] p-3 min-h-0">
      <div className="mb-2.5 flex items-center justify-between">
        <span className="text-[9px] uppercase tracking-widest text-neutral-500">
          Selections
        </span>
        <button
          className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] cursor-pointer transition-colors"
          style={{
            background: focusMode ? "rgba(255,255,255,0.1)" : "transparent",
            color: focusMode ? "#fff" : "#666",
          }}
          onClick={toggleFocusMode}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="6" cy="6" r="1.5" fill="currentColor" />
          </svg>
          Focus
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-2 overflow-y-auto">
        {selections.map((sel) => {
          const chip = chipMap.get(sel.chipId);
          if (!chip) return null;

          const [r, g, b] = chip.rgb;
          const isActive = activeChipId === sel.chipId;
          const borderColor = isActive ? `rgb(${r}, ${g}, ${b})` : "rgb(34, 34, 34)";

          return (
            <div
              key={sel.chipId}
              className="flex items-center gap-2.5 rounded-lg p-2.5 transition-opacity cursor-pointer"
              style={{
                background: isActive ? "#1e1e1e" : "#1a1a1a",
                border: `1px solid ${borderColor}`,
                opacity: sel.visible ? 1 : 0.4,
              }}
              onClick={() => focusOnChip(chip.position)}
            >
              <div
                className="h-8 w-8 flex-shrink-0 rounded-md"
                style={{ backgroundColor: `rgb(${r}, ${g}, ${b})` }}
              />
              <div className="flex-1 font-mono text-xs tabular-nums">
                <div>
                  <span className="text-neutral-500">H</span>{" "}
                  <span className="font-semibold">{chip.hsb.h}°</span>
                  <span className="ml-1.5 text-neutral-500">S</span>{" "}
                  <span className="font-semibold">{chip.hsb.s}%</span>
                  <span className="ml-1.5 text-neutral-500">B</span>{" "}
                  <span className="font-semibold">{chip.hsb.b}%</span>
                </div>
                <div className="mt-0.5 text-neutral-500 text-[10px]">
                  #{r.toString(16).padStart(2, "0")}{g.toString(16).padStart(2, "0")}{b.toString(16).padStart(2, "0")}
                </div>
              </div>
              <button
                className="flex-shrink-0 cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleVisibility(sel.chipId);
                }}
              >
                {sel.visible ? <EyeOpen /> : <EyeClosed />}
              </button>
              <button
                className="flex-shrink-0 cursor-pointer text-neutral-600 hover:text-neutral-400"
                onClick={(e) => {
                  e.stopPropagation();
                  deselectChip(sel.chipId);
                }}
              >
                ×
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
