import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import ColorChips from "./ColorChips";
import HueSlice from "./HueSlice";
import EdgeConnections from "./EdgeConnections";

export default function MunsellScene() {
  return (
    <Canvas
      camera={{ position: [20, 15, 20], fov: 50 }}
      gl={{ antialias: true }}
    >
      <ambientLight intensity={0.8} />
      <directionalLight position={[10, 20, 10]} intensity={0.5} />
      <ColorChips />
      <HueSlice />
      <EdgeConnections />
      <OrbitControls target={[0, 5, 0]} enableDamping dampingFactor={0.1} />
    </Canvas>
  );
}
