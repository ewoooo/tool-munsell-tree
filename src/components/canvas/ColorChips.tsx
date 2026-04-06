import { useRef, useMemo } from "react";
import { useFrame, ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { useMunsellStore } from "@/stores/use-munsell-store";

const CHIP_RADIUS = 0.3;
const HOVER_SCALE = 1.8;
const DIM_FACTOR = 0.08;
const tempObject = new THREE.Object3D();
const tempColor = new THREE.Color();

export default function ColorChips() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const chips = useMunsellStore((s) => s.chips);
  const selections = useMunsellStore((s) => s.selections);
  const hoveredChipId = useMunsellStore((s) => s.hoveredChipId);
  const selectChip = useMunsellStore((s) => s.selectChip);
  const setHoveredChip = useMunsellStore((s) => s.setHoveredChip);

  const selectedIds = useMemo(
    () => new Set(selections.map((s) => s.chipId)),
    [selections]
  );

  // Active hue slices — chips on these hues stay bright, others dim
  const activeHues = useMemo(() => {
    const visibleChipIds = new Set(
      selections.filter((s) => s.visible).map((s) => s.chipId)
    );
    const hues = new Set<number>();
    for (const chip of chips) {
      if (visibleChipIds.has(chip.id)) {
        hues.add(chip.hue);
      }
    }
    return hues;
  }, [chips, selections]);

  const hasSlice = activeHues.size > 0;

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    for (let i = 0; i < chips.length; i++) {
      const chip = chips[i];
      const [r, g, b] = chip.rgb;
      const [x, y, z] = chip.position;

      // Color: dim chips not on active hue slices
      const onSlice = !hasSlice || activeHues.has(chip.hue);
      const factor = onSlice ? 1 : DIM_FACTOR;
      tempColor.setRGB(
        (r / 255) * factor,
        (g / 255) * factor,
        (b / 255) * factor,
        THREE.SRGBColorSpace
      );
      mesh.setColorAt(i, tempColor);

      // Transform
      tempObject.position.set(x, y, z);
      const isHovered = hoveredChipId === chip.id;
      const isSelected = selectedIds.has(chip.id);
      const scale = isHovered || isSelected ? HOVER_SCALE : 1;
      tempObject.scale.setScalar(scale);
      tempObject.updateMatrix();
      mesh.setMatrixAt(i, tempObject.matrix);
    }

    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (e.instanceId !== undefined) {
      setHoveredChip(chips[e.instanceId].id);
    }
  };

  const handlePointerOut = () => {
    setHoveredChip(null);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.instanceId !== undefined) {
      selectChip(chips[e.instanceId].id);
    }
  };

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, chips.length]}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      <sphereGeometry args={[CHIP_RADIUS, 8, 8]} />
      <meshLambertMaterial toneMapped={false} />
    </instancedMesh>
  );
}
