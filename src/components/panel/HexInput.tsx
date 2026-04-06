import { useState } from "react";
import { useMunsellStore } from "@/stores/use-munsell-store";

export default function HexInput() {
    const selectByHex = useMunsellStore((s) => s.selectByHex);
    const [hexInput, setHexInput] = useState("");
    const [error, setError] = useState(false);

    const handleSubmit = () => {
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
        <section className="flex gap-2">
            <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-600 text-xs font-mono">
                    #
                </span>
                <input
                    type="text"
                    value={hexInput}
                    onChange={(e) => {
                        setHexInput(
                            e.target.value
                                .replace(/[^0-9a-fA-F]/g, "")
                                .slice(0, 6),
                        );
                        setError(false);
                    }}
                    onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                    placeholder="hex code"
                    maxLength={6}
                    className="w-full rounded-lg bg-[#161616] h-9 pl-7 pr-3 font-mono text-xs text-neutral-300 placeholder:text-neutral-600 outline-none border transition-colors"
                    style={{
                        borderColor: error ? "#ef4444" : "transparent",
                    }}
                />
            </div>
            <button
                onClick={handleSubmit}
                className="rounded-lg bg-[#161616] h-9 px-4 text-[11px] text-neutral-500 hover:text-white cursor-pointer transition-colors"
            >
                Add
            </button>
        </section>
    );
}
