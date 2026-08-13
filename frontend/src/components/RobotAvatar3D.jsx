import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MeshDistortMaterial, Sphere, Torus } from "@react-three/drei";

export default function RobotAvatar3D({ speaking = false }) {
  const coreRef = useRef();
  const ringRef = useRef();
  const ring2Ref = useRef();

  useFrame((state, delta) => {
    const speed = speaking ? 2.5 : 0.6;
    const distortIntensity = speaking ? 0.6 : 0.25;

    if (coreRef.current) {
      coreRef.current.rotation.y += delta * speed * 0.3;
      coreRef.current.material.distort = distortIntensity;
    }
    if (ringRef.current) {
      ringRef.current.rotation.x += delta * speed;
      ringRef.current.rotation.z += delta * speed * 0.5;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y -= delta * speed * 0.8;
    }
  });

  return (
    <group>
      {/* Core energy sphere */}
      <Sphere ref={coreRef} args={[1, 64, 64]}>
        <MeshDistortMaterial
          color={speaking ? "#A78BFA" : "#7C3AED"}
          emissive={speaking ? "#A78BFA" : "#7C3AED"}
          emissiveIntensity={speaking ? 1.2 : 0.5}
          distort={0.3}
          speed={speaking ? 4 : 1.5}
          roughness={0.2}
          metalness={0.6}
        />
      </Sphere>

      {/* Outer ring */}
      <Torus ref={ringRef} args={[1.6, 0.03, 16, 100]}>
        <meshStandardMaterial
          color="#C4B5FD"
          emissive="#C4B5FD"
          emissiveIntensity={speaking ? 0.8 : 0.3}
        />
      </Torus>

      {/* Inner tilted ring */}
      <Torus ref={ring2Ref} args={[1.3, 0.02, 16, 100]} rotation={[Math.PI / 3, 0, 0]}>
        <meshStandardMaterial
          color="#7C3AED"
          emissive="#7C3AED"
          emissiveIntensity={speaking ? 0.6 : 0.2}
        />
      </Torus>
    </group>
  );
}