"use client";

import { useInView, useMotionValue, useMotionValueEvent, useSpring } from "motion/react";
import { useEffect, useRef } from "react";
import { motionOK } from "./useMotionOK";

/*
  A number that counts to its value the first time it comes into view. The finished value is in the markup, so
  without scripts or with reduced motion it simply reads. After Motion Primitives' Animated Number (MIT).
*/
export function AnimatedNumber({
  value,
  from = 0,
  decimals = 0,
  prefix = "",
  suffix = "",
  className,
}: {
  value: number;
  from?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const fmt = (n: number) =>
    prefix + n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
  const mv = useMotionValue(value);
  const spring = useSpring(mv, { stiffness: 60, damping: 22, mass: 1 });
  useMotionValueEvent(spring, "change", (v) => {
    if (ref.current) ref.current.textContent = fmt(v);
  });

  // Start from the beginning only where motion is wanted and only if the number has not been seen yet.
  useEffect(() => {
    if (!motionOK() || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.9) return;
    mv.jump(from);
    spring.jump(from);
    ref.current.textContent = fmt(from);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (seen) mv.set(value);
  }, [seen, value, mv]);

  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: "tabular-nums" }}>
      {fmt(value)}
    </span>
  );
}
