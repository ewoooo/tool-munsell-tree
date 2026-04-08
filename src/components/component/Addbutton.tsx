import { Button } from "../ui/button";
import { Plus } from "lucide-react";

interface AddButtonProps {
    handler: () => void;
}

export function AddButton({ handler }: AddButtonProps) {
    return (
        <Button className="p-2 hover:bg-gray-800 min-w-12" onClick={handler}>
            <Plus size={12} />
        </Button>
    );
}

export default AddButton;
