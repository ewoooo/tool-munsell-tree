import MunsellScene from "@/components/canvas/MunsellScene";
import SidePanel from "@/components/layout/SidePanel";
import ToolBar from "@/components/ToolBar";
import CommandPalette from "@/components/CommandPalette";
import { useUIStore } from "@/stores/use-ui-store";
import { PanelRightOpen } from "lucide-react";

export default function App() {
    const { sidePanelOpen, toggleSidePanel } = useUIStore();

    return (
        <div className="relative h-full">
            <CommandPalette />
            <MunsellScene />
            <ToolBar />
            {!sidePanelOpen && (
                <button
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={toggleSidePanel}
                    className="absolute top-3 right-3 z-20 rounded-lg border border-white/15 bg-white/5 p-2 text-white/60 backdrop-blur-md transition-colors hover:bg-white/10 hover:text-white/90"
                    title="패널 열기"
                >
                    <PanelRightOpen size={18} />
                </button>
            )}
            <div
                className={`absolute top-3 right-3 bottom-3 z-10 transition-all duration-300 ease-in-out ${sidePanelOpen ? "translate-x-0 opacity-100" : "translate-x-[calc(100%+12px)] opacity-0"}`}
            >
                <SidePanel />
            </div>
        </div>
    );
}
