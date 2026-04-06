import { useMemo } from "react";
import { useMunsellStore } from "@/stores/use-munsell-store";

export default function ValueBar() {
  const chips = useMunsellStore((s) => s.chips);
  const selections = useMunsellStore((s) => s.selections);

  const chipMap = useMemo(
    () => new Map(chips.map((c) => [c.id, c])),
    [chips]
  );

  const markers = useMemo(
    () =>
      selections
        .map((sel) => {
          const chip = chipMap.get(sel.chipId);
          if (!chip) return null;
          const topPercent = 100 - chip.hsb.b;
          const [r, g, b] = chip.rgb;
          const color = `rgb(${r}, ${g}, ${b})`;
          return { chipId: sel.chipId, visible: sel.visible, topPercent, color };
        })
        .filter(Boolean),
    [selections, chipMap]
  );

  return (
    <div className="flex w-12 flex-col items-center rounded-lg bg-[#161616] p-2.5">
      <span className="mb-1.5 text-[8px] uppercase tracking-wider text-neutral-500">
        Value
      </span>
      <div
        className="relative min-h-[140px] flex-1 w-[18px] rounded"
        style={{ background: "linear-gradient(to bottom, #fff, #000)" }}
      >
        {markers.map((m) => (
          <div
            key={m!.chipId}
            className="absolute -left-[3px] h-[3px] w-6 rounded-sm transition-opacity"
            style={{
              top: `${m!.topPercent}%`,
              backgroundColor: m!.color,
              boxShadow: `0 0 4px ${m!.color}88`,
              opacity: m!.visible ? 1 : 0.2,
            }}
          />
        ))}
      </div>
    </div>
  );
}
