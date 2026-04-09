import type { ReactNode, MouseEvent } from "react";

interface Props {
    children: ReactNode;
    onClick?: (e: MouseEvent) => void;
    active?: boolean;
    muted?: boolean;
    disabled?: boolean;
    label?: string;
    className?: string;
}

export default function IconButton({
    children,
    onClick,
    active = false,
    muted = false,
    disabled = false,
    label,
    className = "",
}: Props) {
    const color = active ? "#fff" : muted ? "#555" : "#888";

    return (
        <button
            onClick={onClick}
            disabled={disabled}
            aria-label={label}
            className={`group flex items-center justify-center gap-1 rounded-lg p-1 cursor-pointer transition-colors disabled:opacity-30 disabled:cursor-not-allowed ${className}`}
            style={{
                color,
                background: active ? "rgba(255,255,255,0.08)" : undefined,
                ["--hover-color" as string]: "rgba(255,255,255,0.5)",
            }}
            onMouseEnter={(e) => { if (!disabled) e.currentTarget.style.color = "rgba(255,255,255,0.5)"; }}
            onMouseLeave={(e) => { if (!disabled) e.currentTarget.style.color = color; }}
        >
            {children}
        </button>
    );
}
