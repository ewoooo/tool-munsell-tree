import { useEffect, useState } from "react";
import { Command } from "cmdk";
import {
    Search,
    Eye,
    EyeOff,
    Trash2,
    Crosshair,
    Shield,
    PanelRightOpen,
    PanelRightClose,
} from "lucide-react";
import { useMunsellStore } from "@/stores/use-munsell-store";
import { useUIStore } from "@/stores/use-ui-store";

export default function CommandPalette() {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");

    const viewMode = useMunsellStore((s) => s.viewMode);
    const setViewMode = useMunsellStore((s) => s.setViewMode);
    const selectByHex = useMunsellStore((s) => s.selectByHex);
    const clearSelections = useMunsellStore((s) => s.clearSelections);
    const focusMode = useMunsellStore((s) => s.focusMode);
    const toggleFocusMode = useMunsellStore((s) => s.toggleFocusMode);
    const munsellOnly = useMunsellStore((s) => s.munsellOnly);
    const toggleMunsellOnly = useMunsellStore((s) => s.toggleMunsellOnly);
    const selections = useMunsellStore((s) => s.selections);
    const sidePanelOpen = useUIStore((s) => s.sidePanelOpen);
    const toggleSidePanel = useUIStore((s) => s.toggleSidePanel);

    const shortcuts: Record<string, () => void> = {
        m: () => setViewMode("munsell"),
        h: () => setViewMode("hsb"),
        f: toggleFocusMode,
        n: toggleMunsellOnly,
        x: clearSelections,
        p: toggleSidePanel,
    };

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                setOpen((prev) => !prev);
                return;
            }
            if (open && !e.metaKey && !e.ctrlKey && shortcuts[e.key]) {
                e.preventDefault();
                runAndClose(shortcuts[e.key]);
            }
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [open]);

    const runAndClose = (fn: () => void) => {
        fn();
        setOpen(false);
        setSearch("");
    };

    const handleHexSearch = () => {
        const hex = search.startsWith("#") ? search : `#${search}`;
        if (/^#[0-9a-fA-F]{6}$/.test(hex)) {
            runAndClose(() => selectByHex(hex));
        }
    };

    return (
        <Command.Dialog
            open={open}
            onOpenChange={(v) => {
                setOpen(v);
                if (!v) setSearch("");
            }}
            label="Command Palette"
            className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh] animate-in fade-in duration-150 ease-out"
            onClick={() => setOpen(false)}
        >
            <div
                className="w-[480px] overflow-hidden rounded-lg border border-white/10 bg-[#1a1a1a] shadow-2xl animate-in fade-in slide-in-from-top-2 duration-150 ease-out"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center gap-2 border-b border-white/10 px-4">
                    <Search size={16} className="text-white/30" />
                    <Command.Input
                        value={search}
                        onValueChange={setSearch}
                        placeholder="명령어 또는 hex 코드 입력..."
                        className="flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-white/25"
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && /^#?[0-9a-fA-F]{6}$/.test(search)) {
                                e.preventDefault();
                                handleHexSearch();
                            }
                        }}
                    />
                    <kbd className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-white/30">
                        ESC
                    </kbd>
                </div>

                <Command.List className="max-h-[300px] overflow-y-auto p-2">
                    <Command.Empty className="py-6 text-center text-sm text-white/30">
                        결과 없음
                    </Command.Empty>

                    {/^#?[0-9a-fA-F]{3,6}$/.test(search) && (
                        <Command.Group heading="색상">
                            <Command.Item
                                onSelect={handleHexSearch}
                                className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/70 aria-selected:bg-white/8 aria-selected:text-white"
                            >
                                <div
                                    className="h-4 w-4 rounded-full"
                                    style={{
                                        backgroundColor: search.startsWith("#") ? search : `#${search}`,
                                    }}
                                />
                                가장 가까운 칩 선택
                            </Command.Item>
                        </Command.Group>
                    )}

                    <Command.Group heading="뷰">
                        <Command.Item
                            onSelect={() => runAndClose(() => setViewMode("munsell"))}
                            className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/70 aria-selected:bg-white/8 aria-selected:text-white"
                        >
                            <span className="text-white/40">M</span>
                            Munsell 뷰
                            <span className="ml-auto flex items-center gap-1.5">
                                {viewMode === "munsell" && <span className="text-xs text-white/30">현재</span>}
                                <kbd className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-white/30">M</kbd>
                            </span>
                        </Command.Item>
                        <Command.Item
                            onSelect={() => runAndClose(() => setViewMode("hsb"))}
                            className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/70 aria-selected:bg-white/8 aria-selected:text-white"
                        >
                            <span className="text-white/40">H</span>
                            HSB 뷰
                            <span className="ml-auto flex items-center gap-1.5">
                                {viewMode === "hsb" && <span className="text-xs text-white/30">현재</span>}
                                <kbd className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-white/30">H</kbd>
                            </span>
                        </Command.Item>
                    </Command.Group>

                    <Command.Group heading="선택">
                        <Command.Item
                            onSelect={() => runAndClose(toggleMunsellOnly)}
                            className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/70 aria-selected:bg-white/8 aria-selected:text-white"
                        >
                            <Shield size={16} />
                            Munsell 전용 선택 {munsellOnly ? "끄기" : "켜기"}
                            <span className="ml-auto flex items-center gap-1.5">
                                {munsellOnly && <span className="text-xs text-white/30">활성</span>}
                                <kbd className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-white/30">N</kbd>
                            </span>
                        </Command.Item>
                        <Command.Item
                            onSelect={() => runAndClose(toggleFocusMode)}
                            className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/70 aria-selected:bg-white/8 aria-selected:text-white"
                        >
                            {focusMode ? <EyeOff size={16} /> : <Crosshair size={16} />}
                            Focus 모드 {focusMode ? "끄기" : "켜기"}
                            <kbd className="ml-auto rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-white/30">F</kbd>
                        </Command.Item>
                        <Command.Item
                            disabled={selections.length === 0}
                            onSelect={() => runAndClose(clearSelections)}
                            className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/70 aria-selected:bg-white/8 aria-selected:text-white aria-disabled:opacity-30"
                        >
                            <Trash2 size={16} />
                            전체 선택 해제
                            <span className="ml-auto flex items-center gap-1.5">
                                {selections.length > 0 && <span className="text-xs text-white/30">{selections.length}개</span>}
                                <kbd className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-white/30">X</kbd>
                            </span>
                        </Command.Item>
                    </Command.Group>

                    <Command.Group heading="패널">
                        <Command.Item
                            onSelect={() => runAndClose(toggleSidePanel)}
                            className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/70 aria-selected:bg-white/8 aria-selected:text-white"
                        >
                            {sidePanelOpen ? <PanelRightClose size={16} /> : <PanelRightOpen size={16} />}
                            사이드 패널 {sidePanelOpen ? "숨기기" : "열기"}
                            <kbd className="ml-auto rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-white/30">P</kbd>
                        </Command.Item>
                    </Command.Group>
                </Command.List>

                <div className="border-t border-white/5 px-4 py-2 text-[10px] text-white/20">
                    <span>⌘K</span> 열기 · <span>↑↓</span> 이동 · <span>↵</span> 실행 · 단축키로 바로 실행
                </div>
            </div>
        </Command.Dialog>
    );
}
