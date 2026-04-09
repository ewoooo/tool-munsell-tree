import { useRef, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import ColorChips from "./ColorChips";
import EdgeConnections from "./EdgeConnections";

const MIN_DISTANCE = 20;
const MAX_DISTANCE = 80;
const SOFT_MARGIN = 5;
const ZOOM_DECAY = 0.92;
const ZOOM_SENSITIVITY = 0.08;

function SmoothZoom({ controlsRef }: { controlsRef: React.RefObject<OrbitControlsImpl | null> }) {
  const gl = useThree((s) => s.gl);
  const velocity = useRef(0);

  useEffect(() => {
    const canvas = gl.domElement;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      velocity.current += Math.sign(e.deltaY) * ZOOM_SENSITIVITY;
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, [gl]);

  useFrame(() => {
    const controls = controlsRef.current;
    if (!controls || Math.abs(velocity.current) < 0.001) {
      velocity.current = 0;
      return;
    }

    const cam = controls.object;
    const dir = cam.position.clone().sub(controls.target).normalize();
    const dist = cam.position.distanceTo(controls.target);

    // Soft brake near boundaries
    let brake = 1;
    if (velocity.current < 0 && dist < MIN_DISTANCE + SOFT_MARGIN) {
      brake = Math.max(0, (dist - MIN_DISTANCE) / SOFT_MARGIN);
    } else if (velocity.current > 0 && dist > MAX_DISTANCE - SOFT_MARGIN) {
      brake = Math.max(0, (MAX_DISTANCE - dist) / SOFT_MARGIN);
    }

    const step = velocity.current * brake;
    const newDist = Math.max(MIN_DISTANCE, Math.min(MAX_DISTANCE, dist + step));

    cam.position.copy(controls.target).addScaledVector(dir, newDist);
    controls.update();

    velocity.current *= ZOOM_DECAY * (brake * 0.5 + 0.5);
  });

  return null;
}

function OrbitalLight() {
  const keyRef = useRef<THREE.DirectionalLight>(null);
  const fillRef = useRef<THREE.DirectionalLight>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 0.628;
    if (keyRef.current) {
      keyRef.current.position.set(
        Math.cos(t) * 15,
        10 + Math.sin(t) * 12,
        Math.sin(t * 0.7) * 15
      );
    }
    if (fillRef.current) {
      fillRef.current.position.set(
        Math.cos(t + Math.PI) * 12,
        8 + Math.sin(t + Math.PI) * 8,
        Math.sin(t * 0.7 + Math.PI) * 12
      );
    }
  });

  return (
    <>
      <directionalLight ref={keyRef} intensity={0.8} />
      <directionalLight ref={fillRef} intensity={0.4} color="#b0c4ff" />
    </>
  );
}

function Scene() {
  const controlsRef = useRef<OrbitControlsImpl>(null);

  return (
    <>
      <color attach="background" args={["#000000"]} />
      <ambientLight intensity={0.8} />
      <OrbitalLight />
      <ColorChips />
      <EdgeConnections />
      <SmoothZoom controlsRef={controlsRef} />
      <OrbitControls
        ref={controlsRef}
        target={[0, 10, 0]}
        enableDamping
        dampingFactor={0.03}
        enableZoom={false}
      />
    </>
  );
}

export default function MunsellScene() {
  return (
    <Canvas
      camera={{ position: [30, 42, 30], fov: 40 }}
      gl={{ antialias: true }}
    >
      <Scene />
    </Canvas>
  );
}
