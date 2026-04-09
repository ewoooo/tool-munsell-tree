import IconButton from "../panel/IconButton";
import HexInput from "../panel/HexInput";
import ValueBar from "../panel/ValueBar";
import HueChromaDonut from "../panel/HueChromaDonut";
import SelectionList from "../panel/SelectionList";
import FloatingPanel from "./FloatingPanel";
import PanelSection from "./PanelSection";
import { useUIStore } from "@/stores/use-ui-store";
import { PanelRightClose } from "lucide-react";

export default function SidePanel() {
    const toggleSidePanel = useUIStore((s) => s.toggleSidePanel);

    return (
        <FloatingPanel className="flex h-full min-w-[350px] flex-col gap-[18px] p-3">
            <div className="shrink-0 flex items-center gap-2">
                <div className="flex-1">
                    <HexInput />
                </div>
                <IconButton
                    onClick={toggleSidePanel}
                    muted
                    label="패널 숨기기"
                    className="p-2"
                >
                    <PanelRightClose size={18} />
                </IconButton>
            </div>
            <PanelSection>
                <HueChromaDonut />
            </PanelSection>
            <PanelSection>
                <ValueBar />
            </PanelSection>
            <PanelSection grow>
                <SelectionList />
            </PanelSection>
        </FloatingPanel>
    );
}
