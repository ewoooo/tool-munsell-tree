import { useRef, useMemo } from "react";
import { useFrame, ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { useMunsellStore } from "@/stores/use-munsell-store";

const CHIP_RADIUS = 0.3;
const HOVER_SCALE = 1.8;
const DIM_OPACITY = 0.12;
const TRANSITION_MS = 150;
const tempObject = new THREE.Object3D();
const tempColor = new THREE.Color();

function easeOut(t: number): number {
  return 1 - (1 - t) * (1 - t);
}

export default function ColorChips() {
  const activeMeshRef = useRef<THREE.InstancedMesh>(null);
  const dimMeshRef = useRef<THREE.InstancedMesh>(null);
  const dimMatRef = useRef<THREE.MeshLambertMaterial>(null);
  const transitionStart = useRef<number | null>(null);
  const fromOpacity = useRef(1);
  const prevHasSlice = useRef(false);

  const chips = useMunsellStore((s) => s.chips);
  const selections = useMunsellStore((s) => s.selections);
  const hoveredChipId = useMunsellStore((s) => s.hoveredChipId);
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

  const hasSlice = activeHues.size > 0;

  const { activeIndices, dimIndices } = useMemo(() => {
    const active: number[] = [];
    const dim: number[] = [];
    for (let i = 0; i < chips.length; i++) {
      if (!hasSlice || activeHues.has(chips[i].hue)) {
        active.push(i);
      } else {
        dim.push(i);
      }
    }
    return { activeIndices: active, dimIndices: dim };
  }, [chips, hasSlice, activeHues]);

  useFrame(() => {
    const activeMesh = activeMeshRef.current;
    const dimMesh = dimMeshRef.current;
    const dimMat = dimMatRef.current;

    // Kick off transition when hasSlice changes
    if (hasSlice !== prevHasSlice.current) {
      fromOpacity.current = dimMat ? dimMat.opacity : (hasSlice ? 1 : DIM_OPACITY);
      transitionStart.current = performance.now();
      prevHasSlice.current = hasSlice;
    }

    // Animate opacity with ease-out over 150ms
    const targetOpacity = hasSlice ? DIM_OPACITY : 1;
    let opacity = targetOpacity;

    if (transitionStart.current !== null) {
      const elapsed = performance.now() - transitionStart.current;
      const t = Math.min(elapsed / TRANSITION_MS, 1);
      opacity = fromOpacity.current + (targetOpacity - fromOpacity.current) * easeOut(t);
      if (t >= 1) transitionStart.current = null;
    }

    if (dimMat) {
      dimMat.opacity = opacity;
      dimMat.transparent = opacity < 0.99;
      dimMat.depthWrite = opacity > 0.99;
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
        const isHovered = hoveredChipId === chip.id;
        const isSelected = selectedIds.has(chip.id);
        const scale = isHovered || isSelected ? HOVER_SCALE : 1;
        tempObject.scale.setScalar(scale);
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

  const handleClick = (e: ThreeEvent<MouseEvent>, indices: number[]) => {
    e.stopPropagation();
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

  return (
    <>
      {/* Active hue chips — fully opaque */}
      <instancedMesh
        ref={activeMeshRef}
        args={[undefined, undefined, chips.length]}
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
