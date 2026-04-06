import { Button } from "../ui/button";

interface AddButtonProps {
    handler: () => void;
    children: React.ReactNode;
}

export function AddButton({ handler, children }: AddButtonProps) {
    return <Button onClick={handler}>{children}</Button>;
}

export default AddButton;
