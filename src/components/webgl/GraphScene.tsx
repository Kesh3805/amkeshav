"use client";

import { Html, Line } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { fixtureEdges, fixtureNodes, type FixtureNode } from "@/lib/fixture";
import s from "./Graph.module.css";

/*
  ReviewGraph's auth-bypass fixture in three dimensions: the changed method at the centre, the callers it reaches
  up to the unguarded route, the overridden interface and the covering test; the comment-only edit and the two
  decoys that must not be flagged sit apart. The removed permission check exists only in the base graph.
  Positions are layout; roles and edges are the fixture's.
*/

export type GraphView = { yaw: number; pitch: number; base: boolean; spin: boolean };

const colour = {
  seed: "#ff5b1f",
  impacted: "#f2f1ed",
  changed: "#8d8c93",
  decoy: "#5a5960",
  removed: "#ff5b1f",
} as const;

function Node({ n, visible }: { n: FixtureNode; visible: boolean }) {
  const r = n.role === "seed" ? 0.34 : n.role === "impacted" ? 0.2 : 0.15;
  const hollow = n.role === "decoy" || n.role === "removed";
  if (!visible) return null;
  return (
    <group position={n.pos}>
      <mesh>
        <sphereGeometry args={[r, 32, 16]} />
        {hollow ? (
          <meshBasicMaterial color={colour[n.role]} wireframe transparent opacity={0.85} />
        ) : (
          <meshStandardMaterial
            color={colour[n.role]}
            emissive={colour[n.role]}
            emissiveIntensity={n.role === "seed" ? 1.1 : 0.25}
            roughness={0.35}
            metalness={0.1}
          />
        )}
      </mesh>
      {n.role === "seed" && (
        <mesh>
          <sphereGeometry args={[0.62, 32, 16]} />
          <meshBasicMaterial color={colour.seed} transparent opacity={0.12} depthWrite={false} />
        </mesh>
      )}
      <Html center position={[0, -r - 0.28, 0]} className={s.label} data-role={n.role} zIndexRange={[20, 0]}>
        <span>{n.label}</span>
        <small>{n.note}</small>
      </Html>
    </group>
  );
}

function Rig({ view, base, version }: { view: { current: GraphView }; base: boolean; version: number }) {
  const group = useRef<THREE.Group>(null);
  const cur = useRef({ yaw: 0, pitch: 0, drift: 0 });
  const { invalidate } = useThree();
  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const v = view.current;
    const c = cur.current;
    if (v.spin) c.drift += dt * 0.16;
    const yaw = v.yaw + c.drift;
    const k = 1 - Math.pow(0.002, dt);
    c.yaw += (yaw - c.yaw) * k;
    c.pitch += (v.pitch - c.pitch) * k;
    g.rotation.set(c.pitch, c.yaw, 0);
    if (v.spin || Math.abs(yaw - c.yaw) > 1e-4 || Math.abs(v.pitch - c.pitch) > 1e-4) invalidate();
  });
  const nodes = useMemo(() => new Map(fixtureNodes.map((n) => [n.id, n])), []);
  // Nudge the demand loop whenever the reader turns or toggles the graph.
  useEffect(() => invalidate(), [version, base, invalidate]);
  return (
    <group ref={group}>
      {fixtureEdges.map(([a, b]) => {
        const removed = b === "rm";
        if (removed && !base) return null;
        return (
          <Line
            key={a + b}
            points={[nodes.get(a)!.pos, nodes.get(b)!.pos]}
            color={removed ? colour.removed : "#f2f1ed"}
            transparent
            opacity={removed ? 0.9 : 0.45}
            lineWidth={removed ? 1.4 : 1.2}
            dashed={removed}
            dashSize={0.12}
            gapSize={0.08}
          />
        );
      })}
      {fixtureNodes.map((n) => (
        <Node key={n.id} n={n} visible={n.role !== "removed" || base} />
      ))}
    </group>
  );
}

export function GraphScene({
  view,
  base,
  version,
  active,
  onReady,
}: {
  view: { current: GraphView };
  base: boolean;
  version: number;
  active: boolean;
  onReady: () => void;
}) {
  useEffect(() => onReady(), [onReady]);
  return (
    <Canvas
      className={s.canvas}
      frameloop={active ? "demand" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.4, 9.5], fov: 42 }}
      gl={{ antialias: true, alpha: true }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.6} />
      <pointLight position={[4, 5, 6]} intensity={60} color="#ffffff" />
      <pointLight position={[-5, -3, 2]} intensity={25} color="#ff5b1f" />
      <Rig view={view} base={base} version={version} />
    </Canvas>
  );
}
