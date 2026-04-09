import { Button } from "../ui/button";
import { Plus } from "lucide-react";

interface AddButtonProps {
    handler: () => void;
}

export function AddButton({ handler }: AddButtonProps) {
    return (
        <Button className="h-9 w-9 p-0 rounded-full border border-neutral-500/50 bg-transparent text-neutral-500 hover:border-white/40 hover:bg-transparent hover:text-white/50 active:bg-white active:text-black active:border-white" onClick={handler}>
            <Plus size={12} />
        </Button>
    );
}

export default AddButton;
