"use client";

import { useMotionValue, useMotionValueEvent, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { motionOK } from "./useMotionOK";

/*
  A number that counts to its value the first time it comes into view. The finished value is in the markup, so
  without scripts or with reduced motion it simply reads. After Motion Primitives' Animated Number (MIT).
  "In view" is checked against where the number actually is on screen, transforms included, both by an observer and
  on scroll, so a number carried in sideways by the pinned work track starts counting when it arrives.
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
  const [seen, setSeen] = useState(false);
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
    const el = ref.current;
    if (!el || seen) return;
    let raf = 0;
    const check = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const inside = r.bottom > 0 && r.top < window.innerHeight * 0.92 && r.right > 0 && r.left < window.innerWidth;
      if (inside) setSeen(true);
    };
    const soon = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    const io = new IntersectionObserver(soon);
    io.observe(el);
    window.addEventListener("scroll", soon, { passive: true });
    soon();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("scroll", soon);
    };
  }, [seen]);
  useEffect(() => {
    if (seen) mv.set(value);
  }, [seen, value, mv]);

  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: "tabular-nums" }}>
      {fmt(value)}
    </span>
  );
}
