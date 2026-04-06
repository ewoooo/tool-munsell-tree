import { useMemo } from "react";
import { useMunsellStore } from "@/stores/use-munsell-store";
import { useCameraStore } from "@/stores/use-camera-store";
import { FocusIcon } from "./icons";
import SelectionItem from "./SelectionItem";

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
        [chips],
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
                        background: focusMode
                            ? "rgba(255,255,255,0.1)"
                            : "transparent",
                        color: focusMode ? "#fff" : "#666",
                    }}
                    onClick={toggleFocusMode}
                >
                    <FocusIcon />
                    Focus
                </button>
            </div>
            <div className="flex flex-1 flex-col gap-2 overflow-y-auto">
                {selections.map((sel) => {
                    const chip = chipMap.get(sel.chipId);
                    if (!chip) return null;

                    return (
                        <SelectionItem
                            key={sel.chipId}
                            chip={chip}
                            isActive={activeChipId === sel.chipId}
                            visible={sel.visible}
                            onFocus={() => focusOnChip(chip.position)}
                            onToggleVisibility={() =>
                                toggleVisibility(sel.chipId)
                            }
                            onRemove={() => deselectChip(sel.chipId)}
                        />
                    );
                })}
            </div>
        </div>
    );
}
