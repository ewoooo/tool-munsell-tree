import type { ReactNode } from "react";

interface Props {
    children: ReactNode;
    className?: string;
    grow?: boolean;
}

export default function PanelSection({ children, className = "", grow = false }: Props) {
    return (
        <div
            className={`${grow ? "min-h-0 flex-1" : "shrink-0"} ${className}`}
        >
            {children}
        </div>
    );
}
