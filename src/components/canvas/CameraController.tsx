import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { useCameraStore } from "@/stores/use-camera-store";

const LERP_FACTOR = 0.05;
const THRESHOLD = 0.01;
const targetVec = new THREE.Vector3();
const posVec = new THREE.Vector3();

interface Props {
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}

export default function CameraController({ controlsRef }: Props) {
  const { camera } = useThree();
  const target = useCameraStore((s) => s.target);
  const isAnimating = useCameraStore((s) => s.isAnimating);
  const finishAnimation = useCameraStore((s) => s.finishAnimation);

  useFrame(() => {
    if (!isAnimating) return;

    const controls = controlsRef.current;
    if (controls) {
      controls.enabled = false;
    }

    posVec.set(...target.position);
    targetVec.set(...target.lookAt);

    camera.position.lerp(posVec, LERP_FACTOR);

    if (controls) {
      controls.target.lerp(targetVec, LERP_FACTOR);
      controls.update();
    }

    const posDist = camera.position.distanceTo(posVec);
    const lookDist = controls ? controls.target.distanceTo(targetVec) : 0;

    if (posDist < THRESHOLD && lookDist < THRESHOLD) {
      finishAnimation();
      if (controls) {
        controls.enabled = true;
      }
    }
  });

  return null;
}
