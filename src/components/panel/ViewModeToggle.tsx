import { useMunsellStore } from "@/stores/use-munsell-store";
import type { ViewMode } from "@/lib/munsell-data";

export default function ViewModeToggle() {
  const viewMode = useMunsellStore((s) => s.viewMode);
  const setViewMode = useMunsellStore((s) => s.setViewMode);

  return (
    <div className="flex rounded-lg bg-[#161616] p-1.5 gap-1">
      {(["munsell", "hsb"] as ViewMode[]).map((mode) => (
        <button
          key={mode}
          className="flex-1 rounded-md py-2 text-[11px] font-medium uppercase tracking-wider cursor-pointer transition-colors"
          style={{
            background: viewMode === mode ? "rgba(255,255,255,0.08)" : "transparent",
            color: viewMode === mode ? "#fff" : "#555",
          }}
          onClick={() => setViewMode(mode)}
        >
          {mode === "munsell" ? "Munsell" : "HSB"}
        </button>
      ))}
    </div>
  );
}
