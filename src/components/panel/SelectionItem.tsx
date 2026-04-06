import type { ColorChip } from "@/types/munsell";
import { EyeOpenIcon, EyeClosedIcon } from "./icons";

interface Props {
    chip: ColorChip;
    isActive: boolean;
    visible: boolean;
    onFocus: () => void;
    onToggleVisibility: () => void;
    onRemove: () => void;
}

export default function SelectionItem({
    chip,
    isActive,
    visible,
    onFocus,
    onToggleVisibility,
    onRemove,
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
            <button
                className="flex-shrink-0 cursor-pointer"
                onClick={(e) => {
                    e.stopPropagation();
                    onToggleVisibility();
                }}
            >
                {visible ? <EyeOpenIcon /> : <EyeClosedIcon />}
            </button>
            <button
                className="flex-shrink-0 cursor-pointer text-neutral-600 hover:text-neutral-400"
                onClick={(e) => {
                    e.stopPropagation();
                    onRemove();
                }}
            >
                ×
            </button>
        </div>
    );
}
