import { useMemo } from "react";
import { useMunsellStore } from "@/stores/use-munsell-store";
import { SectionHeader } from "@/components/component/sectionHeader";

export default function ValueBar() {
    const selections = useMunsellStore((s) => s.selections);
    const hoveredChipId = useMunsellStore((s) => s.hoveredChipId);
    const getChipMap = useMunsellStore((s) => s.getChipMap);

    const chipMap = useMemo(() => getChipMap(), [getChipMap]);

    const markers = useMemo(
        () =>
            selections
                .map((sel) => {
                    const chip = chipMap.get(sel.chipId);
                    if (!chip) return null;
                    const leftPercent = chip.hsb.b;
                    const [r, g, b] = chip.rgb;
                    const color = `rgb(${r}, ${g}, ${b})`;
                    return {
                        chipId: sel.chipId,
                        visible: sel.visible,
                        leftPercent,
                        color,
                    };
                })
                .filter(Boolean),
        [selections, chipMap],
    );

    return (
        <div className="flex flex-col">
            <SectionHeader title="Value" />
            <div
                className="relative h-3 w-full rounded-full"
                style={{ background: "linear-gradient(to right, #000, #fff)" }}
            >
                {markers.map((m) => {
                    const isHovered = hoveredChipId === m!.chipId;
                    return (
                        <div
                            key={m!.chipId}
                            className="absolute -top-1 rounded-sm transition-all duration-150"
                            style={{
                                left: `${m!.leftPercent}%`,
                                width: isHovered ? 5 : 3,
                                height: isHovered ? 20 : 16,
                                backgroundColor: m!.color,
                                boxShadow: isHovered
                                    ? `0 0 8px ${m!.color}, 0 0 16px ${m!.color}66`
                                    : `0 0 4px ${m!.color}88`,
                                opacity: m!.visible ? 1 : 0.2,
                                transform: "translateX(-50%)",
                            }}
                        />
                    );
                })}
            </div>
        </div>
    );
}
