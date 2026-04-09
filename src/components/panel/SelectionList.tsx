import { useMemo } from "react";
import { useMunsellStore } from "@/stores/use-munsell-store";
import { SectionHeader } from "@/components/component/sectionHeader";
import SelectionItem from "./SelectionItem";

export default function SelectionList() {
    const selections = useMunsellStore((s) => s.selections);
    const activeChipId = useMunsellStore((s) => s.activeChipId);
    const toggleVisibility = useMunsellStore((s) => s.toggleVisibility);
    const deselectChip = useMunsellStore((s) => s.deselectChip);
    const getChipMap = useMunsellStore((s) => s.getChipMap);

    const chipMap = useMemo(() => getChipMap(), [getChipMap]);

    if (selections.length === 0) {
        return (
            <div className="flex h-full items-center justify-center">
                <span className="text-sm text-white/25">
                    3D 뷰에서 색상을 클릭하세요
                </span>
            </div>
        );
    }

    return (
        <div className="flex h-full flex-col overflow-hidden">
            <div className="px-1">
                <SectionHeader title="Selections" count={selections.length} />
            </div>
            <div className="flex flex-1 flex-col gap-2 overflow-hidden">
                {selections.map((sel) => {
                    const chip = chipMap.get(sel.chipId);
                    if (!chip) return null;

                    return (
                        <SelectionItem
                            key={sel.chipId}
                            chip={chip}
                            isActive={activeChipId === sel.chipId}
                            visible={sel.visible}
                            onClick={() => toggleVisibility(sel.chipId)}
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
