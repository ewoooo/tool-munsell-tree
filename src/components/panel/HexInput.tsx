import { useState } from "react";
import { useMunsellStore } from "@/stores/use-munsell-store";
import { AddButton } from "../component/Addbutton";

function parseHexList(input: string): string[] {
    return input
        .split(",")
        .map((s) => s.trim().replace(/^#/, ""))
        .filter((s) => /^[0-9a-fA-F]{6}$/.test(s));
}

export default function HexInput() {
    const selectByHex = useMunsellStore((s) => s.selectByHex);
    const [hexInput, setHexInput] = useState("");
    const [error, setError] = useState(false);

    const handleSubmit = () => {
        const raw = hexInput.trim();
        if (!raw) return;

        const hexList = parseHexList(raw);
        if (hexList.length === 0) {
            setError(true);
            return;
        }

        let allOk = true;
        for (const hex of hexList) {
            if (!selectByHex(hex)) allOk = false;
        }

        if (allOk) {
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
                        setHexInput(e.target.value.replace(/[^0-9a-fA-F,# ]/g, ""));
                        setError(false);
                    }}
                    onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                    placeholder="FF5733, 3498DB, ..."
                    className="w-full rounded-[4px] bg-transparent h-9 pl-7 pr-3 font-mono text-xs text-neutral-300 placeholder:text-neutral-600 outline-none border border-neutral-500/50 transition-colors hover:border-white/40 focus:border-white/80"
                    style={error ? { borderColor: "#ef4444" } : undefined}
                />
            </div>
            <AddButton handler={handleSubmit} />
        </section>
    );
}
