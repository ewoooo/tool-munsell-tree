import { useRef, useMemo } from "react";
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
  // Track per-chip opacity for individual transitions
  const chipOpacity = useRef<Float32Array | null>(null);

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

  // Which chips should be dimmed (target state)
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

  useFrame(() => {
    const activeMesh = activeMeshRef.current;
    const dimMesh = dimMeshRef.current;
    const dimMat = dimMatRef.current;

    if (!activeMesh || !dimMesh) return;

    // Init per-chip opacity
    if (!chipOpacity.current || chipOpacity.current.length !== chips.length) {
      chipOpacity.current = new Float32Array(chips.length);
      for (let i = 0; i < chips.length; i++) {
        chipOpacity.current[i] = dimSet.has(i) ? 0 : 1;
      }
    }

    // Lerp each chip's opacity toward target
    let anyDimVisible = false;
    for (let i = 0; i < chips.length; i++) {
      const target = dimSet.has(i) ? 0 : 1;
      chipOpacity.current[i] += (target - chipOpacity.current[i]) * LERP_SPEED;
      if (Math.abs(chipOpacity.current[i] - target) < 0.005) {
        chipOpacity.current[i] = target;
      }
      // A chip is "dim visible" if it's not fully opaque (still in dim mesh)
      if (chipOpacity.current[i] < 0.99) {
        anyDimVisible = true;
      }
    }

    // Global dim material opacity
    const targetGlobalOpacity = anyDimVisible ? DIM_OPACITY : 1;
    currentOpacity.current += (targetGlobalOpacity - currentOpacity.current) * LERP_SPEED;
    if (Math.abs(currentOpacity.current - targetGlobalOpacity) < 0.005) {
      currentOpacity.current = targetGlobalOpacity;
    }

    if (dimMat) {
      dimMat.opacity = currentOpacity.current;
      dimMat.transparent = currentOpacity.current < 0.99;
      dimMat.depthWrite = currentOpacity.current > 0.99;
    }

    // Partition: chip goes to active mesh when opacity >= 0.99, dim mesh otherwise
    for (let i = 0; i < chips.length; i++) {
      const chip = chips[i];
      const [r, g, b] = chip.rgb;
      const [x, y, z] = chip.position;
      const isFullyVisible = chipOpacity.current[i] >= 0.99;

      tempColor.setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);

      if (isFullyVisible) {
        // Show in active mesh
        activeMesh.setColorAt(i, tempColor);
        tempObject.position.set(x, y, z);
        tempObject.scale.setScalar(1);
        tempObject.updateMatrix();
        activeMesh.setMatrixAt(i, tempObject.matrix);
        // Hide in dim mesh
        tempObject.scale.setScalar(0);
        tempObject.updateMatrix();
        dimMesh.setMatrixAt(i, tempObject.matrix);
      } else {
        // Show in dim mesh
        dimMesh.setColorAt(i, tempColor);
        tempObject.position.set(x, y, z);
        tempObject.scale.setScalar(1);
        tempObject.updateMatrix();
        dimMesh.setMatrixAt(i, tempObject.matrix);
        // Hide in active mesh
        tempObject.scale.setScalar(0);
        tempObject.updateMatrix();
        activeMesh.setMatrixAt(i, tempObject.matrix);
      }
    }

    if (activeMesh.instanceColor) activeMesh.instanceColor.needsUpdate = true;
    activeMesh.instanceMatrix.needsUpdate = true;
    if (dimMesh.instanceColor) dimMesh.instanceColor.needsUpdate = true;
    dimMesh.instanceMatrix.needsUpdate = true;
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
