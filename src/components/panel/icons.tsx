export function EyeOpenIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
                d="M8 3.5C4.5 3.5 1.5 8 1.5 8s3 4.5 6.5 4.5S14.5 8 14.5 8s-3-4.5-6.5-4.5z"
                stroke="#888"
                strokeWidth="1.2"
            />
            <circle cx="8" cy="8" r="2" stroke="#888" strokeWidth="1.2" />
        </svg>
    );
}

export function EyeClosedIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
                d="M8 3.5C4.5 3.5 1.5 8 1.5 8s3 4.5 6.5 4.5S14.5 8 14.5 8s-3-4.5-6.5-4.5z"
                stroke="#555"
                strokeWidth="1.2"
            />
            <line x1="3" y1="3" x2="13" y2="13" stroke="#555" strokeWidth="1.2" />
        </svg>
    );
}

export function FocusIcon() {
    return (
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="6" cy="6" r="1.5" fill="currentColor" />
        </svg>
    );
}
