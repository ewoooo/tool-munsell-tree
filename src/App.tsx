import MunsellScene from "@/components/canvas/MunsellScene";
import SidePanel from "@/components/layout/SidePanel";

export default function App() {
    return (
        <div className="flex h-full">
            <div className="flex-1">
                <MunsellScene />
            </div>
            <SidePanel />
        </div>
    );
}
