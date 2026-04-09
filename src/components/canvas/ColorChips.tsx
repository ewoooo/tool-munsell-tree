import { useRef, useMemo } from "react";
import { useFrame, ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { Billboard } from "@react-three/drei";
import { useMunsellStore } from "@/stores/use-munsell-store";

const CHIP_RADIUS = 0.35;
const OUTLINE_RADIUS = CHIP_RADIUS + 0.12;
const OUTLINE_HOVER_RADIUS = OUTLINE_RADIUS * 1.5;
const DIM_OPACITY = 0.05;
const LERP_SPEED = 0.25;
const CLICK_THRESHOLD = 3;
const tempObject = new THREE.Object3D();

function OutlineRing({ position, hovered }: { position: [number, number, number]; hovered: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const current = useRef(OUTLINE_RADIUS);

  useFrame(() => {
    const target = hovered ? OUTLINE_HOVER_RADIUS : OUTLINE_RADIUS;
    current.current += (target - current.current) * LERP_SPEED;

    const mesh = meshRef.current;
    if (!mesh) return;
    const scale = current.current / OUTLINE_RADIUS;
    mesh.scale.setScalar(scale);
  });

  return (
    <Billboard position={position}>
      <mesh ref={meshRef} raycast={() => {}}>
        <ringGeometry args={[OUTLINE_RADIUS - 0.04, OUTLINE_RADIUS, 32]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.9}
          depthTest={false}
        />
      </mesh>
    </Billboard>
  );
}
const tempColor = new THREE.Color();

export default function ColorChips() {
  const activeMeshRef = useRef<THREE.InstancedMesh>(null);
  const dimMeshRef = useRef<THREE.InstancedMesh>(null);
  const hitMeshRef = useRef<THREE.InstancedMesh>(null);

  // Per-chip "activeness" — 1 = fully in active mesh, 0 = fully in dim mesh
  const chipActive = useRef<Float32Array | null>(null);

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

  // Target: which chips should be active (not dimmed)
  const shouldBeActive = useMemo(() => {
    const arr = new Uint8Array(chips.length);
    for (let i = 0; i < chips.length; i++) {
      const chip = chips[i];
      const outOfGamut = isMunsell && !chip.inGamut;
      const offSlice = hasSlice && !activeHues.has(chip.hue);
      arr[i] = (outOfGamut || offSlice) ? 0 : 1;
    }
    return arr;
  }, [chips, isMunsell, hasSlice, activeHues]);

  useFrame(() => {
    const activeMesh = activeMeshRef.current;
    const dimMesh = dimMeshRef.current;
    const hitMesh = hitMeshRef.current;
    if (!activeMesh || !dimMesh || !hitMesh) return;

    // Init
    if (!chipActive.current || chipActive.current.length !== chips.length) {
      chipActive.current = new Float32Array(chips.length);
      for (let i = 0; i < chips.length; i++) {
        chipActive.current[i] = shouldBeActive[i];
      }
    }

    // Lerp each chip toward target
    for (let i = 0; i < chips.length; i++) {
      const target = shouldBeActive[i];
      chipActive.current[i] += (target - chipActive.current[i]) * LERP_SPEED;
      if (Math.abs(chipActive.current[i] - target) < 0.005) {
        chipActive.current[i] = target;
      }
    }

    for (let i = 0; i < chips.length; i++) {
      const chip = chips[i];
      const [r, g, b] = chip.rgb;
      const [x, y, z] = chip.position;
      const t = chipActive.current[i]; // 0..1

      tempColor.setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);

      // Active mesh: scale from 0 to 1 as t goes from 0 to 1
      activeMesh.setColorAt(i, tempColor);
      tempObject.position.set(x, y, z);
      tempObject.scale.setScalar(t);
      tempObject.updateMatrix();
      activeMesh.setMatrixAt(i, tempObject.matrix);

      // Dim mesh: scale from 1 to 0 as t goes from 0 to 1
      dimMesh.setColorAt(i, tempColor);
      tempObject.position.set(x, y, z);
      tempObject.scale.setScalar(1 - t);
      tempObject.updateMatrix();
      dimMesh.setMatrixAt(i, tempObject.matrix);
    }

    // Hitbox mesh: all chips at scale 1, always
    for (let i = 0; i < chips.length; i++) {
      const [x, y, z] = chips[i].position;
      tempObject.position.set(x, y, z);
      tempObject.scale.setScalar(1);
      tempObject.updateMatrix();
      hitMesh.setMatrixAt(i, tempObject.matrix);
    }

    if (activeMesh.instanceColor) activeMesh.instanceColor.needsUpdate = true;
    activeMesh.instanceMatrix.needsUpdate = true;
    if (dimMesh.instanceColor) dimMesh.instanceColor.needsUpdate = true;
    dimMesh.instanceMatrix.needsUpdate = true;
    hitMesh.instanceMatrix.needsUpdate = true;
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
      pointerDown.current = null;
      if (Math.sqrt(dx * dx + dy * dy) > CLICK_THRESHOLD) return;
    }
    if (e.instanceId !== undefined && e.instanceId < chips.length) {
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
    const result: Array<{ chipId: string; position: [number, number, number]; hovered: boolean }> = [];
    for (const chip of chips) {
      if (selectedIds.has(chip.id) || hoveredChipId === chip.id) {
        result.push({ chipId: chip.id, position: chip.position, hovered: hoveredChipId === chip.id });
      }
    }
    return result;
  }, [chips, selectedIds, hoveredChipId]);

  return (
    <>
      {outlineChips.map((item) => (
        <OutlineRing key={item.chipId} position={item.position} hovered={item.hovered} />
      ))}

      {/* Active chips — opaque */}
      <instancedMesh
        key={`active-${chips.length}`}
        ref={activeMeshRef}
        args={[undefined, undefined, chips.length]}
        raycast={() => {}}
      >
        <sphereGeometry args={[CHIP_RADIUS, 16, 16]} />
        <meshPhysicalMaterial
          roughness={0.6}
          clearcoat={0.3}
          clearcoatRoughness={0.4}
        />
      </instancedMesh>

      {/* Dim chips — transparent */}
      <instancedMesh
        key={`dim-${chips.length}`}
        ref={dimMeshRef}
        args={[undefined, undefined, chips.length]}
        raycast={() => {}}
      >
        <sphereGeometry args={[CHIP_RADIUS, 16, 16]} />
        <meshLambertMaterial
          toneMapped={false}
          transparent
          opacity={DIM_OPACITY}
          depthWrite={false}
        />
      </instancedMesh>

      {/* Hitbox — invisible, handles all pointer events */}
      <instancedMesh
        key={`hit-${chips.length}`}
        ref={hitMeshRef}
        args={[undefined, undefined, chips.length]}
        onPointerDown={handlePointerDown}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <sphereGeometry args={[CHIP_RADIUS, 16, 16]} />
        <meshBasicMaterial visible={false} />
      </instancedMesh>
    </>
  );
}
