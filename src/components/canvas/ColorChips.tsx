import { useRef, useMemo, useEffect } from "react";
import { useFrame, ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { Billboard } from "@react-three/drei";
import { useMunsellStore } from "@/stores/use-munsell-store";

const CHIP_RADIUS = 0.3;
const OUTLINE_RADIUS = CHIP_RADIUS + 0.12;
const DIM_OPACITY = 0.12;
const LERP_SPEED = 0.18;
const CLICK_THRESHOLD = 3;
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

  // Which chips should be dimmed
  const dimSet = useMemo(() => {
    const set = new Set<number>();
    for (let i = 0; i < chips.length; i++) {
      const chip = chips[i];
      const outOfGamut = isMunsell && !chip.inGamut;
      const offSlice = hasSlice && !activeHues.has(chip.hue);
      if (outOfGamut || offSlice) set.add(i);
    }
    return set;
  }, [chips, isMunsell, hasSlice, activeHues]);

  const hasDim = dimSet.size > 0;

  // Track previous dimSet to animate transitions
  const prevDimSet = useRef(dimSet);
  const transitioning = useRef(new Set<number>());

  useEffect(() => {
    // Find chips that changed partition
    const changed = new Set<number>();
    for (let i = 0; i < chips.length; i++) {
      if (dimSet.has(i) !== prevDimSet.current.has(i)) {
        changed.add(i);
      }
    }
    transitioning.current = changed;
    prevDimSet.current = dimSet;
  }, [dimSet, chips]);

  useFrame(() => {
    const activeMesh = activeMeshRef.current;
    const dimMesh = dimMeshRef.current;
    const dimMat = dimMatRef.current;

    // Animate opacity
    const targetOpacity = hasDim ? DIM_OPACITY : 1;
    currentOpacity.current += (targetOpacity - currentOpacity.current) * LERP_SPEED;
    if (Math.abs(currentOpacity.current - targetOpacity) < 0.005) {
      currentOpacity.current = targetOpacity;
    }

    if (dimMat) {
      dimMat.opacity = currentOpacity.current;
      dimMat.transparent = currentOpacity.current < 0.99;
      dimMat.depthWrite = currentOpacity.current > 0.99;
    }

    // Render all chips into both meshes
    // Active mesh: non-dimmed chips visible, dimmed chips hidden (scale 0)
    // Dim mesh: dimmed chips visible, non-dimmed chips hidden (scale 0)
    if (activeMesh && dimMesh) {
      for (let i = 0; i < chips.length; i++) {
        const chip = chips[i];
        const [r, g, b] = chip.rgb;
        const [x, y, z] = chip.position;
        const isDim = dimSet.has(i);

        tempColor.setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);

        if (!isDim) {
          // Active mesh: show
          activeMesh.setColorAt(i, tempColor);
          tempObject.position.set(x, y, z);
          tempObject.scale.setScalar(1);
          tempObject.updateMatrix();
          activeMesh.setMatrixAt(i, tempObject.matrix);

          // Dim mesh: hide
          tempObject.scale.setScalar(0);
          tempObject.updateMatrix();
          dimMesh.setMatrixAt(i, tempObject.matrix);
        } else {
          // Dim mesh: show
          dimMesh.setColorAt(i, tempColor);
          tempObject.position.set(x, y, z);
          tempObject.scale.setScalar(1);
          tempObject.updateMatrix();
          dimMesh.setMatrixAt(i, tempObject.matrix);

          // Active mesh: hide
          tempObject.scale.setScalar(0);
          tempObject.updateMatrix();
          activeMesh.setMatrixAt(i, tempObject.matrix);
        }
      }

      if (activeMesh.instanceColor) activeMesh.instanceColor.needsUpdate = true;
      activeMesh.instanceMatrix.needsUpdate = true;
      if (dimMesh.instanceColor) dimMesh.instanceColor.needsUpdate = true;
      dimMesh.instanceMatrix.needsUpdate = true;
    }
  });

  const pointerDown = useRef<{ x: number; y: number } | null>(null);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    pointerDown.current = { x: e.nativeEvent.clientX, y: e.nativeEvent.clientY };
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (pointerDown.current) {
      const dx = e.nativeEvent.clientX - pointerDown.current.x;
      const dy = e.nativeEvent.clientY - pointerDown.current.y;
      if (Math.sqrt(dx * dx + dy * dy) > CLICK_THRESHOLD) return;
    }
    if (e.instanceId !== undefined) {
      selectChip(chips[e.instanceId].id);
    }
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (e.instanceId !== undefined) {
      setHoveredChip(chips[e.instanceId].id);
    }
  };

  const handlePointerOut = () => {
    setHoveredChip(null);
  };

  // Outline rings for selected/hovered chips
  const outlineChips = useMemo(() => {
    const result: Array<{ position: [number, number, number] }> = [];
    for (const chip of chips) {
      if (selectedIds.has(chip.id) || hoveredChipId === chip.id) {
        result.push({ position: chip.position });
      }
    }
    return result;
  }, [chips, selectedIds, hoveredChipId]);

  return (
    <>
      {/* Outline rings */}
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

      {/* Active chips — fully opaque */}
      <instancedMesh
        ref={activeMeshRef}
        args={[undefined, undefined, chips.length]}
        onPointerDown={handlePointerDown}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <sphereGeometry args={[CHIP_RADIUS, 8, 8]} />
        <meshLambertMaterial toneMapped={false} />
      </instancedMesh>

      {/* Dim chips — animated opacity */}
      <instancedMesh
        ref={dimMeshRef}
        args={[undefined, undefined, chips.length]}
        onPointerDown={handlePointerDown}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <sphereGeometry args={[CHIP_RADIUS, 8, 8]} />
        <meshLambertMaterial
          ref={dimMatRef}
          toneMapped={false}
          transparent
          opacity={1}
          depthWrite={false}
        />
      </instancedMesh>
    </>
  );
}
