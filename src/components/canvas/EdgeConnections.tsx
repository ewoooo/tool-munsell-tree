import { useMemo } from "react";
import { Line } from "@react-three/drei";
import { useMunsellStore } from "@/stores/use-munsell-store";

export default function EdgeConnections() {
  const chips = useMunsellStore((s) => s.chips);
  const selections = useMunsellStore((s) => s.selections);

  const visibleSelections = useMemo(
    () => selections.filter((s) => s.visible),
    [selections]
  );

  if (visibleSelections.length < 2) return null;

  const selectedChips = visibleSelections
    .map((s) => chips.find((c) => c.id === s.chipId))
    .filter(Boolean);

  const edges: Array<{
    key: string;
    start: [number, number, number];
    end: [number, number, number];
  }> = [];

  for (let i = 0; i < selectedChips.length; i++) {
    for (let j = i + 1; j < selectedChips.length; j++) {
      const a = selectedChips[i]!;
      const b = selectedChips[j]!;
      edges.push({
        key: `${a.id}-${b.id}`,
        start: a.position,
        end: b.position,
      });
    }
  }

  return (
    <>
      {edges.map((edge) => (
        <Line
          key={edge.key}
          points={[edge.start, edge.end]}
          color="#ffffff"
          lineWidth={1}
          opacity={0.3}
          transparent
          dashed
          dashSize={0.5}
          gapSize={0.3}
        />
      ))}
    </>
  );
}
