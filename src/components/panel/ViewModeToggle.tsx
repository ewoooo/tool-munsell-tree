import { useMunsellStore } from "@/stores/use-munsell-store";
import type { ViewMode } from "@/lib/munsell-data";

export default function ViewModeToggle() {
    const viewMode = useMunsellStore((s) => s.viewMode);
    const setViewMode = useMunsellStore((s) => s.setViewMode);

    return (
        <div className="flex rounded-lg bg-white/5 p-0.5">
            {(["munsell", "hsb"] as ViewMode[]).map((mode) => (
                <button
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    className={`w-[72px] text-center rounded-[4px] py-1.5 text-[14px] lowercase transition-colors cursor-pointer border ${
                        viewMode === mode
                            ? "bg-white/10 text-white border-neutral-500/50"
                            : "text-white/35 border-transparent hover:text-white/60"
                    }`}
                >
                    {mode === "munsell" ? "Munsell" : "HSB"}
                </button>
            ))}
        </div>
    );
}
