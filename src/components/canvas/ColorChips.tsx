import { useRef, useMemo } from "react";
import { useFrame, ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { Billboard } from "@react-three/drei";
import { useMunsellStore } from "@/stores/use-munsell-store";

const CHIP_RADIUS = 0.3;
const OUTLINE_RADIUS = CHIP_RADIUS + 0.12;
const DIM_OPACITY = 0.12;
const CLICK_THRESHOLD = 3; // pixels — ignore clicks if pointer moved more than this
const LERP_SPEED = 0.18;
const tempObject = new THREE.Object3D();
const tempColor = new THREE.Color();

export default function ColorChips() {
  const activeMeshRef = useRef<THREE.InstancedMesh>(null);
  const dimMeshRef = useRef<THREE.InstancedMesh>(null);
  const dimMatRef = useRef<THREE.MeshLambertMaterial>(null);
  const currentOpacity = useRef(1);

  const chips = useMunsellStore((s) => s.chips);
  const viewMode = useMunsellStore((s) => s.viewMode);
  const selections = useMunsellStore((s) => s.selections);
  const hoveredChipId = useMunsellStore((s) => s.hoveredChipId);
  const focusMode = useMunsellStore((s) => s.focusMode);
  const selectChip = useMunsellStore((s) => s.selectChip);
  const setHoveredChip = useMunsellStore((s) => s.setHoveredChip);

  const selectedIds = useMemo(
    () => new Set(selections.map((s) => s.chipId)),
    [selections]
  );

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

  const hasSlice = focusMode && activeHues.size > 0;
  const isMunsell = viewMode === "munsell";

  // Chip is "active" if it should be fully visible
  const { activeIndices, dimIndices } = useMemo(() => {
    const active: number[] = [];
    const dim: number[] = [];
    for (let i = 0; i < chips.length; i++) {
      const chip = chips[i];
      const outOfGamut = isMunsell && !chip.inGamut;
      const offSlice = hasSlice && !activeHues.has(chip.hue);
      if (outOfGamut || offSlice) {
        dim.push(i);
      } else {
        active.push(i);
      }
    }
    return { activeIndices: active, dimIndices: dim };
  }, [chips, isMunsell, hasSlice, activeHues]);

  const hasDim = dimIndices.length > 0;

  useFrame(() => {
    const activeMesh = activeMeshRef.current;
    const dimMesh = dimMeshRef.current;
    const dimMat = dimMatRef.current;

    // Animate opacity transition
    const targetOpacity = hasDim ? DIM_OPACITY : 1;
    currentOpacity.current += (targetOpacity - currentOpacity.current) * LERP_SPEED;

    // Snap when close enough
    if (Math.abs(currentOpacity.current - targetOpacity) < 0.005) {
      currentOpacity.current = targetOpacity;
    }

    if (dimMat) {
      dimMat.opacity = currentOpacity.current;
      dimMat.transparent = currentOpacity.current < 0.99;
      dimMat.depthWrite = currentOpacity.current > 0.99;
    }

    // Active chips
    if (activeMesh) {
      for (let j = 0; j < activeIndices.length; j++) {
        const chip = chips[activeIndices[j]];
        const [r, g, b] = chip.rgb;
        const [x, y, z] = chip.position;

        tempColor.setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
        activeMesh.setColorAt(j, tempColor);

        tempObject.position.set(x, y, z);
        tempObject.scale.setScalar(1);
        tempObject.updateMatrix();
        activeMesh.setMatrixAt(j, tempObject.matrix);
      }
      for (let j = activeIndices.length; j < chips.length; j++) {
        tempObject.scale.setScalar(0);
        tempObject.updateMatrix();
        activeMesh.setMatrixAt(j, tempObject.matrix);
      }
      if (activeMesh.instanceColor) activeMesh.instanceColor.needsUpdate = true;
      activeMesh.instanceMatrix.needsUpdate = true;
    }

    // Dimmed chips
    if (dimMesh) {
      for (let j = 0; j < dimIndices.length; j++) {
        const chip = chips[dimIndices[j]];
        const [r, g, b] = chip.rgb;
        const [x, y, z] = chip.position;

        tempColor.setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
        dimMesh.setColorAt(j, tempColor);

        tempObject.position.set(x, y, z);
        tempObject.scale.setScalar(1);
        tempObject.updateMatrix();
        dimMesh.setMatrixAt(j, tempObject.matrix);
      }
      for (let j = dimIndices.length; j < chips.length; j++) {
        tempObject.scale.setScalar(0);
        tempObject.updateMatrix();
        dimMesh.setMatrixAt(j, tempObject.matrix);
      }
      if (dimMesh.instanceColor) dimMesh.instanceColor.needsUpdate = true;
      dimMesh.instanceMatrix.needsUpdate = true;
    }
  });

  const pointerDown = useRef<{ x: number; y: number } | null>(null);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    pointerDown.current = { x: e.nativeEvent.clientX, y: e.nativeEvent.clientY };
  };

  const handleClick = (e: ThreeEvent<MouseEvent>, indices: number[]) => {
    e.stopPropagation();
    if (pointerDown.current) {
      const dx = e.nativeEvent.clientX - pointerDown.current.x;
      const dy = e.nativeEvent.clientY - pointerDown.current.y;
      if (Math.sqrt(dx * dx + dy * dy) > CLICK_THRESHOLD) return;
    }
    if (e.instanceId !== undefined && e.instanceId < indices.length) {
      selectChip(chips[indices[e.instanceId]].id);
    }
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>, indices: number[]) => {
    e.stopPropagation();
    if (e.instanceId !== undefined && e.instanceId < indices.length) {
      setHoveredChip(chips[indices[e.instanceId]].id);
    }
  };

  const handlePointerOut = () => {
    setHoveredChip(null);
  };

  // Chips that need an outline ring (selected + hovered)
  const outlineChips = useMemo(() => {
    const result: Array<{ position: [number, number, number]; color: string }> = [];
    for (const chip of chips) {
      if (selectedIds.has(chip.id) || hoveredChipId === chip.id) {
        const [r, g, b] = chip.rgb;
        result.push({ position: chip.position, color: `rgb(${r},${g},${b})` });
      }
    }
    return result;
  }, [chips, selectedIds, hoveredChipId]);

  return (
    <>
      {/* Outline rings for selected/hovered chips */}
      {outlineChips.map((item, i) => (
        <Billboard key={i} position={item.position}>
          <mesh>
            <ringGeometry args={[OUTLINE_RADIUS - 0.04, OUTLINE_RADIUS, 32]} />
            <meshBasicMaterial
              color="#ffffff"
              transparent
              opacity={0.9}
              depthTest={false}
            />
          </mesh>
        </Billboard>
      ))}

      {/* Active hue chips — fully opaque */}
      <instancedMesh
        ref={activeMeshRef}
        args={[undefined, undefined, chips.length]}
        onPointerDown={handlePointerDown}
        onPointerOver={(e) => handlePointerOver(e, activeIndices)}
        onPointerOut={handlePointerOut}
        onClick={(e) => handleClick(e, activeIndices)}
      >
        <sphereGeometry args={[CHIP_RADIUS, 8, 8]} />
        <meshLambertMaterial toneMapped={false} />
      </instancedMesh>

      {/* All chips duplicated — opacity animates between 1.0 and DIM_OPACITY */}
      <instancedMesh
        ref={dimMeshRef}
        args={[undefined, undefined, chips.length]}
        onPointerDown={handlePointerDown}
        onPointerOver={(e) => handlePointerOver(e, dimIndices)}
        onPointerOut={handlePointerOut}
        onClick={(e) => handleClick(e, dimIndices)}
      >
        <sphereGeometry args={[CHIP_RADIUS, 8, 8]} />
        <meshLambertMaterial ref={dimMatRef} toneMapped={false} transparent opacity={1} />
      </instancedMesh>
    </>
  );
}
