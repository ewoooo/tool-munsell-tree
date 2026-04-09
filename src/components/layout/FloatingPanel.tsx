import type { ReactNode } from "react";

interface Props {
    children: ReactNode;
    className?: string;
}

export default function FloatingPanel({ children, className = "" }: Props) {
    return (
        <div
            className={`rounded-[4px] border border-neutral-500/50 bg-black backdrop-blur-xl shadow-2xl shadow-black/50 ${className}`}
            onPointerDown={(e) => e.stopPropagation()}
        >
            {children}
        </div>
    );
}
