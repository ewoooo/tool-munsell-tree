import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import type { Line2 } from "three-stdlib";
import { useMunsellStore } from "@/stores/use-munsell-store";

const DASH_SPEED = 0.3;

function AnimatedEdge({
  start,
  end,
}: {
  start: [number, number, number];
  end: [number, number, number];
}) {
  const lineRef = useRef<Line2>(null);

  useFrame((_, delta) => {
    const mat = lineRef.current?.material;
    if (mat && "dashOffset" in mat) {
      (mat as { dashOffset: number }).dashOffset -= delta * DASH_SPEED;
    }
  });

  return (
    <Line
      ref={lineRef}
      points={[start, end]}
      color="#ffffff"
      lineWidth={2}
      opacity={0.3}
      transparent
      dashed
      dashSize={0.5}
      gapSize={0.3}
      depthTest={false}
      renderOrder={1}
    />
  );
}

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
        <AnimatedEdge key={edge.key} start={edge.start} end={edge.end} />
      ))}
    </>
  );
}
