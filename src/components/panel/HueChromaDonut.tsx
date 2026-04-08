import { useMemo } from "react";
import { useMunsellStore } from "@/stores/use-munsell-store";
import { SectionHeader } from "@/components/component/sectionHeader";

const SIZE = 130;
const CENTER = SIZE / 2;
const RADIUS = SIZE / 2 - 3;
const DOT_R = 5;
const MAX_CHROMA = 20;

function chromaToRadius(chroma: number): number {
    return (chroma / MAX_CHROMA) * RADIUS;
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
        [chips],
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
        [selections, chipMap],
    );

    const visibleDots = useMemo(() => dots.filter((d) => d!.visible), [dots]);

    return (
        <div className="flex flex-1 flex-col items-center rounded-lg bg-[#161616] p-3">
            <SectionHeader title="Hue" />

            <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
                {/* Hue spectrum circle */}
                <foreignObject x="0" y="0" width={SIZE} height={SIZE}>
                    <div
                        style={{
                            width: SIZE,
                            height: SIZE,
                            borderRadius: "50%",
                            background:
                                "conic-gradient(from 0deg, #ff0000, #ff8800, #ffff00, #88ff00, #00ff00, #00ff88, #00ffff, #0088ff, #0000ff, #8800ff, #ff00ff, #ff0088, #ff0000)",
                            opacity: 0.15,
                        }}
                    />
                </foreignObject>

                {/* Chroma guide rings */}
                <circle
                    cx={CENTER}
                    cy={CENTER}
                    r={RADIUS * 0.5}
                    fill="none"
                    stroke="#333"
                    strokeWidth="0.5"
                    strokeDasharray="2 2"
                />
                <circle
                    cx={CENTER}
                    cy={CENTER}
                    r={RADIUS}
                    fill="none"
                    stroke="#333"
                    strokeWidth="0.5"
                    strokeDasharray="2 2"
                />

                {/* Center dot */}
                <circle cx={CENTER} cy={CENTER} r={2} fill="#444" />

                {/* Edges between visible dots */}
                {visibleDots.map((a, i) =>
                    visibleDots
                        .slice(i + 1)
                        .map((b) => (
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
                        )),
                )}

                {/* Color dots */}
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
