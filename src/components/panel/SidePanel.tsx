import { useState } from "react";
import { useMunsellStore } from "@/stores/use-munsell-store";
import type { ViewMode } from "@/lib/munsell-data";
import ValueBar from "./ValueBar";
import HueChromaDonut from "./HueChromaDonut";
import SelectionList from "./SelectionList";

export default function SidePanel() {
  const viewMode = useMunsellStore((s) => s.viewMode);
  const setViewMode = useMunsellStore((s) => s.setViewMode);
  const selectByHex = useMunsellStore((s) => s.selectByHex);

  const [hexInput, setHexInput] = useState("");
  const [error, setError] = useState(false);

  const handleHexSubmit = () => {
    const hex = hexInput.trim();
    if (!hex) return;
    const ok = selectByHex(hex);
    if (ok) {
      setHexInput("");
      setError(false);
    } else {
      setError(true);
    }
  };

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

      {/* HEX Input */}
      <div className="flex gap-1.5">
        <div className="relative flex-1">
          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-600 text-xs font-mono">
            #
          </span>
          <input
            type="text"
            value={hexInput}
            onChange={(e) => {
              setHexInput(e.target.value.replace(/[^0-9a-fA-F]/g, "").slice(0, 6));
              setError(false);
            }}
            onKeyDown={(e) => e.key === "Enter" && handleHexSubmit()}
            placeholder="hex code"
            maxLength={6}
            className="w-full rounded-lg bg-[#161616] py-2 pl-7 pr-3 font-mono text-xs text-neutral-300 placeholder:text-neutral-600 outline-none border transition-colors"
            style={{
              borderColor: error ? "#ef4444" : "transparent",
            }}
          />
        </div>
        <button
          onClick={handleHexSubmit}
          className="rounded-lg bg-[#161616] px-3 py-2 text-[11px] text-neutral-400 hover:text-white cursor-pointer transition-colors"
        >
          Add
        </button>
      </div>

      <div className="flex gap-2.5">
        <ValueBar />
        <HueChromaDonut />
      </div>
      <SelectionList />
    </div>
  );
}
