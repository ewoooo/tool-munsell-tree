import React from "react";

interface SectionHeaderProps {
    title: string;
}

export function SectionHeader({ title }: SectionHeaderProps) {
    return (
        <div className="mb-2 text-[8px]  font-mono uppercase tracking-wider text-neutral-500 pb-2">
            <h3>{title}</h3>
        </div>
    );
}

export default SectionHeader;
