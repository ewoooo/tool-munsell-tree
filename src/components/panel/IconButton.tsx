import type { ReactNode, MouseEvent } from "react";

interface Props {
    children: ReactNode;
    onClick?: (e: MouseEvent) => void;
    active?: boolean;
    muted?: boolean;
    label?: string;
    className?: string;
}

export default function IconButton({
    children,
    onClick,
    active = false,
    muted = false,
    label,
    className = "",
}: Props) {
    return (
        <button
            onClick={onClick}
            aria-label={label}
            className={`flex items-center justify-center gap-1 rounded-md p-1 cursor-pointer transition-colors ${className}`}
            style={{
                color: active ? "#fff" : muted ? "#555" : "#888",
                background: active ? "rgba(255,255,255,0.08)" : "transparent",
            }}
        >
            {children}
        </button>
    );
}
