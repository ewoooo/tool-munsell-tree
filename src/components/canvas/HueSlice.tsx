import * as THREE from "three";
import { useMunsellStore } from "@/stores/use-munsell-store";

const SLICE_HEIGHT = 10;
const SLICE_WIDTH = 22;

export default function HueSlice() {
  const getActiveHueSlices = useMunsellStore((s) => s.getActiveHueSlices);
  const hues = getActiveHueSlices();

  return (
    <>
      {hues.map((hue) => {
        const angle = (hue / 100) * Math.PI * 2;
        return (
          <mesh
            key={hue}
            position={[0, SLICE_HEIGHT / 2, 0]}
            rotation={[0, -angle + Math.PI / 2, 0]}
          >
            <planeGeometry args={[SLICE_WIDTH, SLICE_HEIGHT]} />
            <meshStandardMaterial
              color="#ffffff"
              transparent
              opacity={0.06}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </>
  );
}
