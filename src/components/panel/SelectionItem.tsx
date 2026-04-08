import { Eye, EyeOff, X } from "lucide-react";
import type { ColorChip } from "@/types/munsell";
import IconButton from "./IconButton";

interface Props {
    chip: ColorChip;
    isActive: boolean;
    visible: boolean;
    onFocus: () => void;
    onToggleVisibility: () => void;
    onRemove: () => void;
    onHover: (hovering: boolean) => void;
}

export default function SelectionItem({
    chip,
    isActive,
    visible,
    onFocus,
    onToggleVisibility,
    onRemove,
    onHover,
}: Props) {
    const [r, g, b] = chip.rgb;
    const borderColor = isActive
        ? `rgb(${r}, ${g}, ${b})`
        : "rgb(34, 34, 34)";

    return (
        <div
            className="flex items-center gap-2.5 rounded-lg p-2.5 transition-opacity cursor-pointer"
            style={{
                background: isActive ? "#1e1e1e" : "#1a1a1a",
                border: `1px solid ${borderColor}`,
                opacity: visible ? 1 : 0.4,
            }}
            onClick={onFocus}
            onMouseEnter={() => onHover(true)}
            onMouseLeave={() => onHover(false)}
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
                    #{r.toString(16).padStart(2, "0")}
                    {g.toString(16).padStart(2, "0")}
                    {b.toString(16).padStart(2, "0")}
                </div>
            </div>
            <IconButton
                onClick={(e) => { e.stopPropagation(); onToggleVisibility(); }}
                muted={!visible}
                label="Toggle visibility"
            >
                {visible ? <Eye size={14} /> : <EyeOff size={14} />}
            </IconButton>
            <IconButton
                onClick={(e) => { e.stopPropagation(); onRemove(); }}
                muted
                label="Remove"
            >
                <X size={14} />
            </IconButton>
        </div>
    );
}
