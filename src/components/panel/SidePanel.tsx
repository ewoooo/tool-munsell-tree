import ViewModeToggle from "./ViewModeToggle";
import HexInput from "./HexInput";
import ValueBar from "./ValueBar";
import HueChromaDonut from "./HueChromaDonut";
import SelectionList from "./SelectionList";

export default function SidePanel() {
    return (
        <div className="flex h-full w-[300px] flex-col gap-3 border-l border-white/10 bg-[#0d0d0d] p-3">
            <ViewModeToggle />
            <HexInput />
            <div className="flex gap-2.5">
                <ValueBar />
                <HueChromaDonut />
            </div>
            <SelectionList />
        </div>
    );
}
