import { useMemo } from "react";
import { Crosshair, Trash2 } from "lucide-react";
import { useMunsellStore } from "@/stores/use-munsell-store";
import { useCameraStore } from "@/stores/use-camera-store";
import IconButton from "./IconButton";
import SelectionItem from "./SelectionItem";

export default function SelectionList() {
    const chips = useMunsellStore((s) => s.chips);
    const selections = useMunsellStore((s) => s.selections);
    const activeChipId = useMunsellStore((s) => s.activeChipId);
    const focusMode = useMunsellStore((s) => s.focusMode);
    const toggleVisibility = useMunsellStore((s) => s.toggleVisibility);
    const toggleFocusMode = useMunsellStore((s) => s.toggleFocusMode);
    const clearSelections = useMunsellStore((s) => s.clearSelections);
    const deselectChip = useMunsellStore((s) => s.deselectChip);
    const setHoveredChip = useMunsellStore((s) => s.setHoveredChip);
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
                <div className="flex items-center gap-1">
                    <IconButton
                        onClick={toggleFocusMode}
                        active={focusMode}
                        label="Focus mode"
                        className="gap-1.5 px-2 py-1 text-[10px]"
                    >
                        <Crosshair size={12} />
                        <span>Focus</span>
                    </IconButton>
                    <IconButton
                        onClick={clearSelections}
                        label="Clear all"
                        className="gap-1.5 px-2 py-1 text-[10px]"
                    >
                        <Trash2 size={12} />
                        <span>Clear</span>
                    </IconButton>
                </div>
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
                            onHover={(hovering) =>
                                setHoveredChip(hovering ? sel.chipId : null)
                            }
                        />
                    );
                })}
            </div>
        </div>
    );
}
