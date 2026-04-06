import { useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import ColorChips from "./ColorChips";
import HueSlice from "./HueSlice";
import EdgeConnections from "./EdgeConnections";
import CameraController from "./CameraController";

function Scene() {
  const controlsRef = useRef<OrbitControlsImpl>(null);

  return (
    <>
      <ambientLight intensity={0.8} />
      <directionalLight position={[10, 20, 10]} intensity={0.5} />
      <ColorChips />
      <HueSlice />
      <EdgeConnections />
      <CameraController controlsRef={controlsRef} />
      <OrbitControls
        ref={controlsRef}
        target={[0, 5, 0]}
        enableDamping
        dampingFactor={0.1}
      />
    </>
  );
}

export default function MunsellScene() {
  return (
    <Canvas
      camera={{ position: [20, 15, 20], fov: 50 }}
      gl={{ antialias: true }}
    >
      <Scene />
    </Canvas>
  );
}
