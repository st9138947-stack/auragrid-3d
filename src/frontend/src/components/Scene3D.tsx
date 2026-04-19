import { Line, OrbitControls, Sphere } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { GridStatus, MeterReading } from "../types/grid";

// ─── Star Field ──────────────────────────────────────────────────────────────
function StarField() {
  const pointsRef = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 90;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 90;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 90;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.012;
      pointsRef.current.rotation.x += delta * 0.004;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#6366f1"
        size={0.05}
        transparent
        opacity={0.18}
        sizeAttenuation
      />
    </points>
  );
}

// ─── Particles along power lines ─────────────────────────────────────────────
function ParticleFlow({
  from,
  to,
  isTheft,
}: {
  from: [number, number, number];
  to: [number, number, number];
  isTheft: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const tRef = useRef(Math.random());

  useFrame((_, delta) => {
    tRef.current = (tRef.current + delta * (isTheft ? 0.8 : 0.35)) % 1;
    if (groupRef.current) {
      groupRef.current.position.set(
        from[0] + (to[0] - from[0]) * tRef.current,
        from[1] + (to[1] - from[1]) * tRef.current,
        from[2] + (to[2] - from[2]) * tRef.current,
      );
    }
  });

  return (
    <group ref={groupRef}>
      <Sphere args={[isTheft ? 0.07 : 0.05, 6, 6]}>
        <meshStandardMaterial
          color={isTheft ? "#ef4444" : "#22d3ee"}
          emissive={isTheft ? "#ff0000" : "#22d3ee"}
          emissiveIntensity={isTheft ? 4 : 2.5}
        />
      </Sphere>
    </group>
  );
}

// ─── Transformer (center) ────────────────────────────────────────────────────
function TransformerNode({ hasTheft }: { hasTheft: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const outerGlowRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    const t = Date.now() * 0.001;
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.6;
      meshRef.current.rotation.z += delta * 0.25;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.9;
      const pulse1 = 1 + 0.08 * Math.sin(t * 2);
      ring1Ref.current.scale.setScalar(pulse1);
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.x += delta * 0.6;
      const pulse2 = 1 + 0.06 * Math.sin(t * 1.7 + 1);
      ring2Ref.current.scale.setScalar(pulse2);
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.y += delta * 0.4;
      const pulse3 = 1 + 0.1 * Math.sin(t * 1.3 + 2);
      ring3Ref.current.scale.setScalar(pulse3);
    }
    if (outerGlowRef.current) {
      outerGlowRef.current.rotation.y -= delta * 0.18;
      const outerScale = 1 + 0.12 * Math.sin(t * 1.1);
      outerGlowRef.current.scale.setScalar(outerScale);
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Outermost glow sphere */}
      <Sphere ref={outerGlowRef} args={[2.2, 32, 32]}>
        <meshStandardMaterial
          color={hasTheft ? "#ef4444" : "#6366f1"}
          emissive={hasTheft ? "#ef4444" : "#4f8ef7"}
          emissiveIntensity={hasTheft ? 0.6 : 0.45}
          transparent
          opacity={0.1}
          side={THREE.BackSide}
        />
      </Sphere>

      {/* Mid glow */}
      <Sphere args={[1.5, 32, 32]}>
        <meshStandardMaterial
          color={hasTheft ? "#ff4444" : "#4f8ef7"}
          emissive={hasTheft ? "#ef4444" : "#6366f1"}
          emissiveIntensity={0.8}
          transparent
          opacity={0.18}
          side={THREE.BackSide}
        />
      </Sphere>

      {/* Inner glow */}
      <Sphere args={[1.05, 32, 32]}>
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={0.7}
          transparent
          opacity={0.22}
          side={THREE.BackSide}
        />
      </Sphere>

      {/* Core icosahedron */}
      <mesh ref={meshRef}>
        <icosahedronGeometry args={[0.82, 1]} />
        <meshStandardMaterial
          color={hasTheft ? "#ff6644" : "#4f8ef7"}
          emissive={hasTheft ? "#ef4444" : "#6366f1"}
          emissiveIntensity={hasTheft ? 3.5 : 2.8}
          metalness={0.92}
          roughness={0.04}
        />
      </mesh>

      {/* Concentric orbital rings */}
      <mesh ref={ring1Ref} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.35, 0.022, 8, 80]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={4}
          transparent
          opacity={0.85}
        />
      </mesh>
      <mesh ref={ring2Ref} rotation={[0.5, 0.3, 0]}>
        <torusGeometry args={[1.55, 0.016, 8, 80]} />
        <meshStandardMaterial
          color={hasTheft ? "#ef4444" : "#6366f1"}
          emissive={hasTheft ? "#ef4444" : "#6366f1"}
          emissiveIntensity={3.5}
          transparent
          opacity={0.7}
        />
      </mesh>
      <mesh ref={ring3Ref} rotation={[-0.4, 1.0, 0.3]}>
        <torusGeometry args={[1.72, 0.012, 6, 80]} />
        <meshStandardMaterial
          color="#a78bfa"
          emissive="#a78bfa"
          emissiveIntensity={3}
          transparent
          opacity={0.55}
        />
      </mesh>

      {/* Lights */}
      <pointLight color="#22d3ee" intensity={12} distance={16} />
      <pointLight
        color={hasTheft ? "#ef4444" : "#6366f1"}
        intensity={6}
        distance={8}
      />
    </group>
  );
}

// ─── Orbit Ring ──────────────────────────────────────────────────────────────
function OrbitRing({
  radius,
  opacity = 0.22,
}: { radius: number; opacity?: number }) {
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
      lineWidth={0.55}
      transparent
      opacity={opacity}
    />
  );
}

// ─── Meter Node ──────────────────────────────────────────────────────────────
function MeterNode({
  meter,
  angle,
  radius,
}: { meter: MeterReading; angle: number; radius: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const outerRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const isTheft = meter.theftDetected;

  const x = radius * Math.cos(angle);
  const z = radius * Math.sin(angle);

  useFrame(() => {
    const t = Date.now() * 0.003;
    if (!meshRef.current || !glowRef.current) return;
    if (isTheft) {
      const pulse = 1 + 0.5 * Math.abs(Math.sin(t * 1.6));
      meshRef.current.scale.setScalar(pulse);
      glowRef.current.scale.setScalar(pulse * 2.0);
      if (outerRef.current) outerRef.current.scale.setScalar(pulse * 2.8);
      if (lightRef.current)
        lightRef.current.intensity = 4 + 5 * Math.abs(Math.sin(t * 1.6));
    } else {
      const idlePulse = 1 + 0.07 * Math.sin(t * 0.65);
      meshRef.current.scale.setScalar(idlePulse);
      glowRef.current.scale.setScalar(1.5);
      if (outerRef.current) outerRef.current.scale.setScalar(2.0);
      if (lightRef.current) lightRef.current.intensity = 1.8;
    }
  });

  return (
    <group position={[x, 0, z]}>
      {/* Outer halo — theft only */}
      {isTheft && (
        <Sphere ref={outerRef} args={[0.52, 12, 12]}>
          <meshStandardMaterial
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={1.5}
            transparent
            opacity={0.08}
            side={THREE.BackSide}
          />
        </Sphere>
      )}

      {/* Inner glow halo */}
      <Sphere ref={glowRef} args={[0.38, 14, 14]}>
        <meshStandardMaterial
          color={isTheft ? "#ef4444" : "#22d3ee"}
          emissive={isTheft ? "#ef4444" : "#22d3ee"}
          emissiveIntensity={isTheft ? 3.0 : 1.2}
          transparent
          opacity={isTheft ? 0.3 : 0.14}
          side={THREE.BackSide}
        />
      </Sphere>

      {/* Main meter sphere */}
      <Sphere ref={meshRef} args={[0.24, 16, 16]}>
        <meshStandardMaterial
          color={isTheft ? "#ff4444" : "#4f8ef7"}
          emissive={isTheft ? "#ff0000" : "#22d3ee"}
          emissiveIntensity={isTheft ? 4.5 : 2.2}
          metalness={0.85}
          roughness={0.08}
        />
      </Sphere>

      <pointLight
        ref={lightRef}
        color={isTheft ? "#ef4444" : "#22d3ee"}
        intensity={isTheft ? 7 : 1.8}
        distance={isTheft ? 7 : 4}
      />
    </group>
  );
}

// ─── Connection Lines + Particles ────────────────────────────────────────────
function PowerGrid({
  meters,
  radius,
}: { meters: MeterReading[]; radius: number }) {
  const lines = useMemo(
    () =>
      meters.map((meter, i) => {
        const angle = (i / meters.length) * Math.PI * 2;
        return {
          key: meter.id.toString(),
          from: [0, 0, 0] as [number, number, number],
          to: [radius * Math.cos(angle), 0, radius * Math.sin(angle)] as [
            number,
            number,
            number,
          ],
          isTheft: meter.theftDetected,
        };
      }),
    [meters, radius],
  );

  return (
    <>
      {lines.map((line) => (
        <>
          <Line
            key={`line-${line.key}`}
            points={[line.from, line.to]}
            color={line.isTheft ? "#ef4444" : "#6366f1"}
            lineWidth={line.isTheft ? 1.8 : 0.7}
            transparent
            opacity={line.isTheft ? 0.92 : 0.4}
            dashed={line.isTheft}
            dashSize={0.2}
            gapSize={0.09}
          />
          <ParticleFlow
            key={`particle-${line.key}`}
            from={line.from}
            to={line.to}
            isTheft={line.isTheft}
          />
        </>
      ))}
    </>
  );
}

// ─── Ground Grid ─────────────────────────────────────────────────────────────
function GroundPlane({ lightTheme = false }: { lightTheme?: boolean }) {
  return (
    <>
      <gridHelper
        args={[
          32,
          32,
          lightTheme ? "#93c5fd" : "#1e3a5f",
          lightTheme ? "#bfdbfe" : "#0f2040",
        ]}
        position={[0, -1.45, 0]}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.46, 0]}>
        <planeGeometry args={[32, 32]} />
        <meshStandardMaterial
          color={lightTheme ? "#dbeafe" : "#050d20"}
          transparent
          opacity={lightTheme ? 0.35 : 0.55}
          metalness={0.1}
          roughness={0.9}
        />
      </mesh>
    </>
  );
}

// ─── Scene Contents ──────────────────────────────────────────────────────────
function SceneContents({
  gridStatus,
  lightTheme = false,
}: { gridStatus: GridStatus | null; lightTheme?: boolean }) {
  const meters = gridStatus?.meters ?? [];
  const ORBIT_RADIUS = 4.2;
  const hasTheft = meters.some((m) => m.theftDetected);

  return (
    <>
      {lightTheme ? (
        <>
          {/* Brighter ambient for white background scene */}
          <ambientLight intensity={0.6} color="#e0e7ff" />
          <directionalLight
            position={[6, 10, 6]}
            intensity={1.2}
            color="#c7d2fe"
          />
          <directionalLight
            position={[-6, 8, -4]}
            intensity={0.5}
            color="#bfdbfe"
          />
        </>
      ) : (
        <>
          {/* Dark scene ambient for deep space atmosphere */}
          <ambientLight intensity={0.3} color="#1a1a3e" />
          <directionalLight
            position={[6, 10, 6]}
            intensity={0.6}
            color="#6366f1"
          />
          <directionalLight
            position={[-6, 8, -4]}
            intensity={0.25}
            color="#22d3ee"
          />
        </>
      )}
      {hasTheft && (
        <pointLight
          position={[0, 6, 0]}
          color="#ef4444"
          intensity={3.5}
          distance={24}
        />
      )}
      <pointLight
        position={[0, 8, 8]}
        color="#22d3ee"
        intensity={1.5}
        distance={20}
      />

      <StarField />
      <GroundPlane lightTheme={lightTheme} />
      <OrbitRing radius={ORBIT_RADIUS} />
      <OrbitRing radius={ORBIT_RADIUS * 0.55} opacity={0.1} />
      <PowerGrid meters={meters} radius={ORBIT_RADIUS} />
      <TransformerNode hasTheft={hasTheft} />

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
        maxDistance={17}
        maxPolarAngle={Math.PI / 2.1}
        autoRotate
        autoRotateSpeed={hasTheft ? 0.6 : 0.25}
      />
    </>
  );
}

// ─── Main Export ──────────────────────────────────────────────────────────────
interface Scene3DProps {
  gridStatus: GridStatus | null;
  lightTheme?: boolean;
}

export function Scene3D({ gridStatus, lightTheme = false }: Scene3DProps) {
  return (
    <Canvas
      camera={{ position: [0, 7.5, 12], fov: 50 }}
      style={{ background: "transparent" }}
      gl={{ antialias: true, alpha: true }}
      shadows
    >
      <fog attach="fog" args={[lightTheme ? "#c7d2fe" : "#0a0a1a", 24, 55]} />
      <SceneContents gridStatus={gridStatus} lightTheme={lightTheme} />
    </Canvas>
  );
}
