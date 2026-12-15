"use client";

import { useRef, type ReactNode } from "react";
import s from "./bits.module.css";

/* A burst of short lines from the point of a click, after React Bits' ClickSpark. Decoration only; skipped with reduced motion. */
export function ClickSpark({ children, count = 10, className = "" }: { children: ReactNode; count?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const burst = (e: React.MouseEvent) => {
    const host = ref.current;
    if (!host || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = host.getBoundingClientRect();
    const x = (e.clientX || r.left + r.width / 2) - r.left;
    const y = (e.clientY || r.top + r.height / 2) - r.top;
    for (let i = 0; i < count; i++) {
      const sp = document.createElement("span");
      sp.className = s.spark;
      sp.style.left = `${x}px`;
      sp.style.top = `${y}px`;
      sp.style.setProperty("--a", `${(360 / count) * i}deg`);
      host.appendChild(sp);
      sp.addEventListener("animationend", () => sp.remove());
    }
  };
  return (
    <span ref={ref} className={`${s.sparkHost} ${className}`} onClickCapture={burst}>
      {children}
    </span>
  );
}
