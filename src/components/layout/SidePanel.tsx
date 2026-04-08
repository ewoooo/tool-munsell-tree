import ViewModeToggle from "../panel/ViewModeToggle";
import HexInput from "../panel/HexInput";
import ValueBar from "../panel/ValueBar";
import HueChromaDonut from "../panel/HueChromaDonut";
import SelectionList from "../panel/SelectionList";

export default function SidePanel() {
    return (
        <section className="flex h-full w-[300px] flex-col gap-3 border-l border-white/10 bg-[#0d0d0d] p-3">
            <ViewModeToggle />
            <HexInput />
            <div className="flex gap-2.5">
                <ValueBar />
                <HueChromaDonut />
            </div>
            <SelectionList />
        </section>
    );
}
