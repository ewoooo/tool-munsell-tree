import { useMemo } from "react";
import { useMunsellStore } from "@/stores/use-munsell-store";

const SIZE = 130;
const CENTER = SIZE / 2;
const OUTER_R = SIZE / 2 - 3;
const INNER_R = OUTER_R * 0.44;
const DOT_R = 5;
const MAX_CHROMA = 20;

function chromaToRadius(chroma: number): number {
  const range = OUTER_R - INNER_R;
  return INNER_R + (chroma / MAX_CHROMA) * range;
}

function hsbToPosition(h: number, chroma: number): { x: number; y: number } {
  const angle = ((h - 90) * Math.PI) / 180;
  const r = chromaToRadius(chroma);
  return {
    x: CENTER + r * Math.cos(angle),
    y: CENTER + r * Math.sin(angle),
  };
}

export default function HueChromaDonut() {
  const chips = useMunsellStore((s) => s.chips);
  const selections = useMunsellStore((s) => s.selections);

  const chipMap = useMemo(
    () => new Map(chips.map((c) => [c.id, c])),
    [chips]
  );

  const dots = useMemo(
    () =>
      selections
        .map((sel) => {
          const chip = chipMap.get(sel.chipId);
          if (!chip) return null;
          const pos = hsbToPosition(chip.hsb.h, chip.chroma);
          const [r, g, b] = chip.rgb;
          return {
            chipId: sel.chipId,
            visible: sel.visible,
            x: pos.x,
            y: pos.y,
            color: `rgb(${r}, ${g}, ${b})`,
          };
        })
        .filter(Boolean),
    [selections, chipMap]
  );

  const visibleDots = useMemo(() => dots.filter((d) => d!.visible), [dots]);

  return (
    <div className="flex flex-1 flex-col items-center rounded-lg bg-[#161616] p-2.5">
      <span className="mb-1.5 text-[8px] uppercase tracking-wider text-neutral-500">
        Hue · Chroma
      </span>
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
        <defs>
          <mask id="donut-mask">
            <circle cx={CENTER} cy={CENTER} r={OUTER_R} fill="white" />
            <circle cx={CENTER} cy={CENTER} r={INNER_R} fill="black" />
          </mask>
        </defs>

        <foreignObject x="0" y="0" width={SIZE} height={SIZE} mask="url(#donut-mask)">
          <div
            style={{
              width: SIZE,
              height: SIZE,
              borderRadius: "50%",
              background:
                "conic-gradient(from 0deg, #ff0000, #ff8800, #ffff00, #88ff00, #00ff00, #00ff88, #00ffff, #0088ff, #0000ff, #8800ff, #ff00ff, #ff0088, #ff0000)",
              opacity: 0.2,
            }}
          />
        </foreignObject>

        <circle
          cx={CENTER}
          cy={CENTER}
          r={(OUTER_R + INNER_R) / 2}
          fill="none"
          stroke="#333"
          strokeWidth="0.5"
          strokeDasharray="2 2"
        />
        <circle cx={CENTER} cy={CENTER} r={2} fill="#444" />

        {visibleDots.map((a, i) =>
          visibleDots.slice(i + 1).map((b) => (
            <line
              key={`${a!.chipId}-${b!.chipId}`}
              x1={a!.x}
              y1={a!.y}
              x2={b!.x}
              y2={b!.y}
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="1"
              strokeDasharray="3 2"
            />
          ))
        )}

        {dots.map((d) => (
          <circle
            key={d!.chipId}
            cx={d!.x}
            cy={d!.y}
            r={DOT_R}
            fill={d!.color}
            stroke={d!.visible ? "#fff" : "#666"}
            strokeWidth={1.5}
            opacity={d!.visible ? 1 : 0.25}
          />
        ))}
      </svg>
    </div>
  );
}
