import { useMunsellStore } from "@/stores/use-munsell-store";
import type { ViewMode } from "@/lib/munsell-data";
import ValueBar from "./ValueBar";
import HueChromaDonut from "./HueChromaDonut";
import SelectionList from "./SelectionList";

export default function SidePanel() {
  const viewMode = useMunsellStore((s) => s.viewMode);
  const setViewMode = useMunsellStore((s) => s.setViewMode);

  return (
    <div className="flex h-full w-[300px] flex-col gap-3 border-l border-white/10 bg-[#0d0d0d] p-3.5">
      {/* View Mode Toggle */}
      <div className="flex rounded-lg bg-[#161616] p-1">
        {(["munsell", "hsb"] as ViewMode[]).map((mode) => (
          <button
            key={mode}
            className="flex-1 rounded-md px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider cursor-pointer transition-colors"
            style={{
              background: viewMode === mode ? "rgba(255,255,255,0.08)" : "transparent",
              color: viewMode === mode ? "#fff" : "#666",
            }}
            onClick={() => setViewMode(mode)}
          >
            {mode === "munsell" ? "Munsell" : "HSB"}
          </button>
        ))}
      </div>

      <div className="flex gap-2.5">
        <ValueBar />
        <HueChromaDonut />
      </div>
      <SelectionList />
    </div>
  );
}
