import { Eye, EyeOff, X } from "lucide-react";
import type { ColorChip } from "@/types/munsell";
import { useMunsellStore } from "@/stores/use-munsell-store";
import IconButton from "./IconButton";

interface Props {
    chip: ColorChip;
    isActive: boolean;
    visible: boolean;
    onClick: () => void;
    onToggleVisibility: () => void;
    onRemove: () => void;
}

export default function SelectionItem({
    chip,
    visible,
    onClick,
    onToggleVisibility,
    onRemove,
}: Props) {
    const isHovered = useMunsellStore((s) => s.hoveredChipId === chip.id);
    const setHoveredChip = useMunsellStore((s) => s.setHoveredChip);
    const [r, g, b] = chip.rgb;

    return (
        <div
            className="flex items-center gap-3 rounded-[4px] border px-3 py-2 cursor-pointer select-none transition-all duration-150"
            draggable={false}
            style={{
                borderColor: isHovered
                    ? "rgba(255,255,255,0.4)"
                    : "rgba(115,115,115,0.5)",
                opacity: visible ? 1 : 0.4,
            }}
            onClick={onClick}
            onMouseEnter={() => setHoveredChip(chip.id)}
            onMouseLeave={() => setHoveredChip(null)}
        >
            <div
                className="h-4 w-4 flex-shrink-0 rounded-full"
                style={{ backgroundColor: `rgb(${r}, ${g}, ${b})` }}
            />
            <div className="flex-1 font-mono text-[11px] tabular-nums">
                <div className="flex items-center gap-2 text-white/80">
                    <span className="text-white/40">H</span>{" "}
                    <span className="font-medium">{chip.hsb.h}°</span>
                    <span className="ml-2 text-white/40">S</span>{" "}
                    <span className="font-medium">{chip.hsb.s}%</span>
                    <span className="ml-2 text-white/40">B</span>{" "}
                    <span className="font-medium">{chip.hsb.b}%</span>
                </div>
                <div className="mt-0.5 flex items-center gap-1.5">
                    <span className="text-white/30 text-[10px]">
                        #{r.toString(16).padStart(2, "0")}
                        {g.toString(16).padStart(2, "0")}
                        {b.toString(16).padStart(2, "0")}
                    </span>
                    <span
                        className={`rounded px-1 py-px text-[9px] font-medium ${
                            chip.inGamut
                                ? "bg-white/8 text-white/40"
                                : "bg-amber-500/15 text-amber-400/70"
                        }`}
                    >
                        {chip.inGamut ? "MUN" : "HSB"}
                    </span>
                </div>
            </div>
            <IconButton
                onClick={(e) => {
                    e.stopPropagation();
                    onToggleVisibility();
                }}
                muted
                label="Toggle visibility"
            >
                {visible ? <Eye size={14} /> : <EyeOff size={14} />}
            </IconButton>
            <IconButton
                onClick={(e) => {
                    e.stopPropagation();
                    onRemove();
                }}
                muted
                label="Remove"
            >
                <X size={14} />
            </IconButton>
        </div>
    );
}
