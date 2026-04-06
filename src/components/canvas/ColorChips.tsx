import { useRef, useMemo } from "react";
import { useFrame, ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { useMunsellStore } from "@/stores/use-munsell-store";

const CHIP_RADIUS = 0.3;
const HOVER_SCALE = 1.8;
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

  // Set instance colors once on mount / when chips change
  const colorArray = useMemo(() => {
    const arr = new Float32Array(chips.length * 3);
    for (let i = 0; i < chips.length; i++) {
      const [r, g, b] = chips[i].rgb;
      tempColor.setRGB(r / 255, g / 255, b / 255);
      tempColor.toArray(arr, i * 3);
    }
    return arr;
  }, [chips]);

  // Apply colors imperatively after mesh is ready
  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    // Set per-instance colors on first run (or whenever colorArray changes)
    if (!mesh.instanceColor) {
      const colorBuf = new THREE.InstancedBufferAttribute(colorArray, 3);
      mesh.instanceColor = colorBuf;
    }

    for (let i = 0; i < chips.length; i++) {
      const chip = chips[i];
      const [x, y, z] = chip.position;
      tempObject.position.set(x, y, z);
      const isHovered = hoveredChipId === chip.id;
      const isSelected = selectedIds.has(chip.id);
      const scale = isHovered || isSelected ? HOVER_SCALE : 1;
      tempObject.scale.setScalar(scale);
      tempObject.updateMatrix();
      mesh.setMatrixAt(i, tempObject.matrix);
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
      <meshStandardMaterial vertexColors toneMapped={false} />
    </instancedMesh>
  );
}
