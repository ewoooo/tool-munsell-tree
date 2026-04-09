import { useMunsellStore } from "@/stores/use-munsell-store";
import FloatingPanel from "./layout/FloatingPanel";
import ViewModeToggle from "./panel/ViewModeToggle";

export default function ToolBar() {
    const focusMode = useMunsellStore((s) => s.focusMode);
    const toggleFocusMode = useMunsellStore((s) => s.toggleFocusMode);
    const munsellOnly = useMunsellStore((s) => s.munsellOnly);
    const toggleMunsellOnly = useMunsellStore((s) => s.toggleMunsellOnly);
    const selections = useMunsellStore((s) => s.selections);
    const clearSelections = useMunsellStore((s) => s.clearSelections);

    return (
        <FloatingPanel className="absolute bottom-4 left-1/2 z-20 -translate-x-1/2 flex items-center gap-1 px-1.5 py-1.5">
            <ViewModeToggle />

            <div className="mx-1 h-4 w-px bg-white/10" />

            <ToolButton
                active={munsellOnly}
                onClick={toggleMunsellOnly}
                label="MUN"
            />
            <ToolButton
                active={focusMode}
                onClick={toggleFocusMode}
                label="Focus"
            />
            <ToolButton
                onClick={clearSelections}
                disabled={selections.length === 0}
                label="Clear"
            />
        </FloatingPanel>
    );
}

function ToolButton({
    active = false,
    disabled = false,
    onClick,
    label,
}: {
    active?: boolean;
    disabled?: boolean;
    onClick: () => void;
    label: string;
}) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`rounded-[4px] px-2.5 py-1.5 min-w-[72px] text-[14px] font-light lowercase transition-colors cursor-pointer border disabled:opacity-25 disabled:cursor-not-allowed ${
                active
                    ? "bg-transparent text-white border-neutral-500/50"
                    : "text-white/35 border-transparent hover:text-white/60"
            }`}
        >
            {label}
        </button>
    );
}
