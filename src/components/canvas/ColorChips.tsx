import { useRef, useMemo } from "react";
import { useFrame, ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { Billboard } from "@react-three/drei";
import { useMunsellStore } from "@/stores/use-munsell-store";

const CHIP_RADIUS = 0.3;
const OUTLINE_RADIUS = CHIP_RADIUS + 0.12;
const DIM_FACTOR = 0.08;
const LERP_SPEED = 0.18;
const CLICK_THRESHOLD = 3;
const tempObject = new THREE.Object3D();
const tempColor = new THREE.Color();

export default function ColorChips() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  // Per-instance current color for lerp
  const currentColors = useRef<Float32Array | null>(null);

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

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    // Init current colors buffer
    if (!currentColors.current || currentColors.current.length !== chips.length * 3) {
      currentColors.current = new Float32Array(chips.length * 3);
      // Initialize to full brightness
      for (let i = 0; i < chips.length; i++) {
        const [r, g, b] = chips[i].rgb;
        currentColors.current[i * 3] = r / 255;
        currentColors.current[i * 3 + 1] = g / 255;
        currentColors.current[i * 3 + 2] = b / 255;
      }
    }

    for (let i = 0; i < chips.length; i++) {
      const chip = chips[i];
      const [r, g, b] = chip.rgb;
      const [x, y, z] = chip.position;

      // Determine if this chip should be dimmed
      const outOfGamut = isMunsell && !chip.inGamut;
      const offSlice = hasSlice && !activeHues.has(chip.hue);
      const shouldDim = outOfGamut || offSlice;
      const factor = shouldDim ? DIM_FACTOR : 1;

      // Target color
      const tr = (r / 255) * factor;
      const tg = (g / 255) * factor;
      const tb = (b / 255) * factor;

      // Lerp current → target
      const idx = i * 3;
      currentColors.current[idx] += (tr - currentColors.current[idx]) * LERP_SPEED;
      currentColors.current[idx + 1] += (tg - currentColors.current[idx + 1]) * LERP_SPEED;
      currentColors.current[idx + 2] += (tb - currentColors.current[idx + 2]) * LERP_SPEED;

      tempColor.setRGB(
        currentColors.current[idx],
        currentColors.current[idx + 1],
        currentColors.current[idx + 2],
        THREE.SRGBColorSpace
      );
      mesh.setColorAt(i, tempColor);

      // Transform
      tempObject.position.set(x, y, z);
      tempObject.scale.setScalar(1);
      tempObject.updateMatrix();
      mesh.setMatrixAt(i, tempObject.matrix);
    }

    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.instanceMatrix.needsUpdate = true;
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

      {/* All chips — single InstancedMesh */}
      <instancedMesh
        ref={meshRef}
        args={[undefined, undefined, chips.length]}
        onPointerDown={handlePointerDown}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <sphereGeometry args={[CHIP_RADIUS, 8, 8]} />
        <meshLambertMaterial toneMapped={false} />
      </instancedMesh>
    </>
  );
}
