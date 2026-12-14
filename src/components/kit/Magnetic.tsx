"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useRef, type ReactNode } from "react";
import { useMotionOK } from "./useMotionOK";

/*
  Pulls its child towards the pointer when the pointer comes near, and springs back when it leaves.
  After Motion Primitives' Magnetic (MIT), written for this site.
*/
export function Magnetic({ children, strength = 0.35, range = 90 }: { children: ReactNode; strength?: number; range?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const ok = useMotionOK();
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 });

  const onMove = (e: React.PointerEvent) => {
    if (!ok || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    if (Math.hypot(dx, dy) > range + Math.max(r.width, r.height) / 2) return reset();
    x.set(dx * strength);
    y.set(dy * strength);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.span
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      style={{ x, y, display: "inline-flex" }}
    >
      {children}
    </motion.span>
  );
}
