import { Line, OrbitControls, Sphere } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { GridStatus, MeterReading } from "../types/grid";

// ─── Star Field Background ───────────────────────────────────────────────────
function StarField() {
  const pointsRef = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 80;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 80;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 80;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.015;
      pointsRef.current.rotation.x += delta * 0.005;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#5b82e0"
        size={0.07}
        transparent
        opacity={0.45}
        sizeAttenuation
      />
    </points>
  );
}

// ─── Transformer (center) ────────────────────────────────────────────────────
function TransformerNode() {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.5;
      meshRef.current.rotation.z += delta * 0.2;
    }
    if (glowRef.current) {
      glowRef.current.rotation.y -= delta * 0.25;
      const scale = 1 + 0.1 * Math.sin(Date.now() * 0.002);
      glowRef.current.scale.setScalar(scale);
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.8;
      const pulse = 1 + 0.05 * Math.sin(Date.now() * 0.003);
      ringRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Outer glow shell */}
      <Sphere ref={glowRef} args={[1.6, 32, 32]}>
        <meshStandardMaterial
          color="#4f8ef7"
          emissive="#4f8ef7"
          emissiveIntensity={0.6}
          transparent
          opacity={0.1}
          side={THREE.BackSide}
        />
      </Sphere>

      {/* Second inner glow */}
      <Sphere args={[1.1, 32, 32]}>
        <meshStandardMaterial
          color="#3b82f6"
          emissive="#3b82f6"
          emissiveIntensity={0.5}
          transparent
          opacity={0.18}
          side={THREE.BackSide}
        />
      </Sphere>

      {/* Core icosahedron */}
      <mesh ref={meshRef}>
        <icosahedronGeometry args={[0.85, 1]} />
        <meshStandardMaterial
          color="#4f8ef7"
          emissive="#6366f1"
          emissiveIntensity={2.2}
          metalness={0.9}
          roughness={0.05}
        />
      </mesh>

      {/* Orbital ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.3, 0.025, 8, 64]} />
        <meshStandardMaterial
          color="#6366f1"
          emissive="#6366f1"
          emissiveIntensity={3}
          transparent
          opacity={0.8}
        />
      </mesh>

      {/* Strong central light */}
      <pointLight color="#6366f1" intensity={10} distance={14} />
      <pointLight color="#3b82f6" intensity={4} distance={6} />
    </group>
  );
}

// ─── Orbit Ring ──────────────────────────────────────────────────────────────
function OrbitRing({ radius }: { radius: number }) {
  const points = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 128; i++) {
      const angle = (i / 128) * Math.PI * 2;
      pts.push([radius * Math.cos(angle), 0, radius * Math.sin(angle)]);
    }
    return pts;
  }, [radius]);

  return (
    <Line
      points={points}
      color="#6366f1"
      lineWidth={0.6}
      transparent
      opacity={0.25}
    />
  );
}

// ─── Meter Node ──────────────────────────────────────────────────────────────
interface MeterNodeProps {
  meter: MeterReading;
  angle: number;
  radius: number;
}

function MeterNode({ meter, angle, radius }: MeterNodeProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const isTheft = meter.theftDetected;

  const x = radius * Math.cos(angle);
  const z = radius * Math.sin(angle);

  useFrame(() => {
    if (!meshRef.current || !glowRef.current) return;
    const t = Date.now() * 0.003;
    if (isTheft) {
      const pulse = 1 + 0.45 * Math.abs(Math.sin(t));
      meshRef.current.scale.setScalar(pulse);
      glowRef.current.scale.setScalar(pulse * 1.8);
      if (lightRef.current) {
        lightRef.current.intensity = 3 + 4 * Math.abs(Math.sin(t));
      }
    } else {
      const idlePulse = 1 + 0.06 * Math.sin(t * 0.7);
      meshRef.current.scale.setScalar(idlePulse);
      glowRef.current.scale.setScalar(1.4);
      if (lightRef.current) {
        lightRef.current.intensity = 1.5;
      }
    }
  });

  return (
    <group position={[x, 0, z]}>
      {/* Outer glow halo */}
      <Sphere ref={glowRef} args={[0.42, 16, 16]}>
        <meshStandardMaterial
          color={isTheft ? "#ef4444" : "#6366f1"}
          emissive={isTheft ? "#ef4444" : "#6366f1"}
          emissiveIntensity={isTheft ? 2.5 : 1.0}
          transparent
          opacity={isTheft ? 0.28 : 0.15}
          side={THREE.BackSide}
        />
      </Sphere>

      {/* Main meter sphere */}
      <Sphere ref={meshRef} args={[0.26, 16, 16]}>
        <meshStandardMaterial
          color={isTheft ? "#ef4444" : "#4f8ef7"}
          emissive={isTheft ? "#ff0000" : "#6366f1"}
          emissiveIntensity={isTheft ? 3.5 : 1.8}
          metalness={0.8}
          roughness={0.1}
        />
      </Sphere>

      {/* Point light */}
      <pointLight
        ref={lightRef}
        color={isTheft ? "#ef4444" : "#6366f1"}
        intensity={isTheft ? 5 : 1.5}
        distance={5}
      />
    </group>
  );
}

// ─── Connection Lines ─────────────────────────────────────────────────────────
interface ConnectionLinesProps {
  meters: MeterReading[];
  radius: number;
}

function ConnectionLines({ meters, radius }: ConnectionLinesProps) {
  const lines = useMemo(() => {
    return meters.map((meter, i) => {
      const angle = (i / meters.length) * Math.PI * 2;
      const x = radius * Math.cos(angle);
      const z = radius * Math.sin(angle);
      return {
        key: meter.id.toString(),
        points: [
          [0, 0, 0],
          [x, 0, z],
        ] as [number, number, number][],
        isTheft: meter.theftDetected,
      };
    });
  }, [meters, radius]);

  return (
    <>
      {lines.map((line) => (
        <Line
          key={line.key}
          points={line.points}
          color={line.isTheft ? "#ef4444" : "#6366f1"}
          lineWidth={line.isTheft ? 1.5 : 0.7}
          transparent
          opacity={line.isTheft ? 0.9 : 0.4}
          dashed={line.isTheft}
          dashSize={0.18}
          gapSize={0.08}
        />
      ))}
    </>
  );
}

// ─── Ground Grid ─────────────────────────────────────────────────────────────
function GroundPlane() {
  return (
    <>
      <gridHelper
        args={[30, 30, "#1e3a5f", "#0f2040"]}
        position={[0, -1.4, 0]}
      />
      {/* Subtle floor reflection */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.41, 0]}>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial
          color="#060e1f"
          transparent
          opacity={0.5}
          metalness={0.3}
          roughness={0.8}
        />
      </mesh>
    </>
  );
}

// ─── Scene Contents ──────────────────────────────────────────────────────────
function SceneContents({ gridStatus }: { gridStatus: GridStatus | null }) {
  const meters = gridStatus?.meters ?? [];
  const ORBIT_RADIUS = 4.2;
  const hasTheft = meters.some((m) => m.theftDetected);

  return (
    <>
      <ambientLight intensity={0.15} color="#0d1a35" />
      <directionalLight position={[6, 10, 6]} intensity={0.5} color="#a8c4f5" />
      {/* Red ambient when theft active */}
      {hasTheft && (
        <pointLight
          position={[0, 5, 0]}
          color="#ef4444"
          intensity={2.5}
          distance={20}
        />
      )}

      <StarField />
      <GroundPlane />
      <OrbitRing radius={ORBIT_RADIUS} />
      <ConnectionLines meters={meters} radius={ORBIT_RADIUS} />
      <TransformerNode />

      {meters.map((meter, i) => (
        <MeterNode
          key={meter.id.toString()}
          meter={meter}
          angle={(i / Math.max(meters.length, 1)) * Math.PI * 2}
          radius={ORBIT_RADIUS}
        />
      ))}

      <OrbitControls
        enablePan={false}
        minDistance={5}
        maxDistance={16}
        maxPolarAngle={Math.PI / 2.1}
        autoRotate
        autoRotateSpeed={0.3}
      />
    </>
  );
}

// ─── Main Export ──────────────────────────────────────────────────────────────
interface Scene3DProps {
  gridStatus: GridStatus | null;
}

export function Scene3D({ gridStatus }: Scene3DProps) {
  return (
    <Canvas
      camera={{ position: [0, 7, 11], fov: 52 }}
      style={{ background: "transparent" }}
      gl={{ antialias: true, alpha: true }}
      shadows
    >
      {/* Subtle fog to separate 3D depth from white UI */}
      <fog attach="fog" args={["#0d1535", 18, 45]} />
      <SceneContents gridStatus={gridStatus} />
    </Canvas>
  );
}
