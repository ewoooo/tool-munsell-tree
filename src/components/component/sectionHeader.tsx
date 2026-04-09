interface SectionHeaderProps {
    title: string;
    count?: number;
}

export function SectionHeader({ title, count }: SectionHeaderProps) {
    return (
        <div className="mb-2 pb-1">
            <span
                className="text-[16px] text-white"
                style={{ letterSpacing: "-0.02em" }}
            >
                {title}
                {count !== undefined && (
                    <span className="ml-1.5 text-white/20">{count}</span>
                )}
            </span>
        </div>
    );
}

export default SectionHeader;
