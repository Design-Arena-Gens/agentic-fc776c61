"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Stars, OrbitControls, Trail } from "@react-three/drei";
import * as THREE from "three";
import { useRef, useMemo } from "react";
import { useUniverseStore, Body } from "@/store/useStore";

const G = 39.47841760435743; // 4?? AU^3 / (M? * yr?)

function updatePhysics(bodies: Body[], dtYears: number): Body[] {
  const n = bodies.length;
  const positions = new Array(n).fill(0).map((_, i) => new THREE.Vector3().fromArray(bodies[i].position));
  const velocities = new Array(n).fill(0).map((_, i) => new THREE.Vector3().fromArray(bodies[i].velocity));
  const masses = bodies.map(b => b.mass);
  const radii = bodies.map(b => b.radius);

  // Compute accelerations (O(n^2))
  const acc = new Array(n).fill(0).map(() => new THREE.Vector3(0, 0, 0));
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const dx = positions[j].clone().sub(positions[i]);
      const r2 = Math.max(dx.lengthSq(), 1e-8);
      const invR = 1 / Math.sqrt(r2);
      const invR3 = invR * invR * invR;
      const force = dx.multiplyScalar(G * invR3);
      acc[i].add(force.clone().multiplyScalar(masses[j]));
      acc[j].add(force.clone().multiplyScalar(-masses[i]));
    }
  }

  // Leapfrog integration
  for (let i = 0; i < n; i++) {
    velocities[i].add(acc[i].clone().multiplyScalar(dtYears));
    positions[i].add(velocities[i].clone().multiplyScalar(dtYears));
  }

  // Handle collisions/merges
  const alive = new Array(n).fill(true);
  for (let i = 0; i < n; i++) {
    if (!alive[i]) continue;
    for (let j = i + 1; j < n; j++) {
      if (!alive[j]) continue;
      const dist = positions[i].distanceTo(positions[j]);
      if (dist <= radii[i] + radii[j]) {
        // Merge j into i (larger mass survives)
        const keep = masses[i] >= masses[j] ? i : j;
        const lose = keep === i ? j : i;
        const M = masses[i] + masses[j];
        const v = velocities[i].clone().multiplyScalar(masses[i]).add(velocities[j].clone().multiplyScalar(masses[j])).multiplyScalar(1 / M);
        const r = Math.cbrt(Math.pow(radii[i], 3) + Math.pow(radii[j], 3));
        const p = positions[i].clone().multiplyScalar(masses[i]).add(positions[j].clone().multiplyScalar(masses[j])).multiplyScalar(1 / M);
        positions[keep] = p;
        velocities[keep] = v;
        masses[keep] = M;
        radii[keep] = r;
        alive[lose] = false;
      }
    }
  }

  const updated: Body[] = [];
  for (let i = 0; i < n; i++) {
    if (!alive[i]) continue;
    const b = bodies[i];
    const newTrail = b.trail.slice();
    newTrail.push([positions[i].x, positions[i].y, positions[i].z]);
    if (newTrail.length > b.maxTrailPoints) newTrail.shift();
    updated.push({
      ...b,
      position: [positions[i].x, positions[i].y, positions[i].z],
      velocity: [velocities[i].x, velocities[i].y, velocities[i].z],
      mass: masses[i],
      radius: radii[i],
      trail: newTrail
    });
  }

  return updated;
}

function BodiesRenderer() {
  const { bodies, setBodies, timeScale, paused, focusId } = useUniverseStore();
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const dtYears = paused ? 0 : (delta * timeScale) / (60 * 60 * 24 * 365.25); // seconds -> years (approx)
    if (dtYears <= 0) return;
    const next = updatePhysics(bodies, dtYears);
    setBodies(next);

    // Camera follow
    if (focusId && groupRef.current) {
      const target = next.find(b => b.id === focusId);
      if (target) {
        const t = new THREE.Vector3().fromArray(target.position);
        state.camera.position.lerp(t.clone().add(new THREE.Vector3(2, 1, 2).multiplyScalar(5 * target.radius + 1)), 0.05);
        (state.controls as any)?.target?.lerp(t, 0.1);
      }
    }
  });

  return (
    <group ref={groupRef}>
      {bodies.map((b) => (
        <group key={b.id} position={b.position as any}>
          <mesh>
            <sphereGeometry args={[b.radius, 32, 32]} />
            <meshStandardMaterial color={b.color} emissive={b.color} emissiveIntensity={0.3} />
          </mesh>
          <Trail
            width={0.2}
            color={new THREE.Color(b.color)}
            length={b.maxTrailPoints}
            decay={1}
            local={false}
            stride={1}
            attenuation={(t) => t}
          >
            <mesh />
          </Trail>
        </group>
      ))}
    </group>
  );
}

export default function UniverseCanvas() {
  return (
    <Canvas camera={{ position: [6, 3, 6], fov: 50 }} shadows>
      <color attach="background" args={["#000"]} />
      <ambientLight intensity={0.3} />
      <pointLight position={[0, 0, 0]} intensity={2.5} distance={1000} decay={2} />
      <Stars radius={300} depth={50} count={5000} factor={4} saturation={0} fade speed={0.5} />
      <BodiesRenderer />
      {/* @ts-ignore */}
      <OrbitControls makeDefault enablePan enableDamping dampingFactor={0.1} />
    </Canvas>
  );
}
