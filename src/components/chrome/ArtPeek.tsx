"use client";

import { useEffect, useRef } from "react";
import s from "./ArtPeek.module.css";

/*
  Hovering a project in an index shows its plate beside the cursor. Pointer devices only, and nothing moves with
  reduced motion: the plate then appears in place without following.
*/
export function ArtPeek() {
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = ref.current;
    if (!img || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    let raf = 0;
    let on: HTMLElement | null = null;

    const tick = () => {
      x += (tx - x) * (still ? 1 : 0.18);
      y += (ty - y) * (still ? 1 : 0.18);
      img.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = on && Math.hypot(tx - x, ty - y) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    const place = (e: PointerEvent) => {
      // Sit to the right of the cursor, or to its left near the right edge.
      const w = img.offsetWidth || 320;
      tx = e.clientX + 28 + w > innerWidth ? e.clientX - 28 - w : e.clientX + 28;
      ty = Math.min(innerHeight - (img.offsetHeight || 180) - 12, Math.max(12, e.clientY - 90));
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const over = (e: PointerEvent) => {
      const a = (e.target as Element).closest<HTMLElement>("[data-art]");
      if (a === on) return;
      on = a;
      if (a) {
        if (img.getAttribute("src") !== a.dataset.art) img.src = a.dataset.art!;
        if (img.dataset.shown === undefined) {
          place(e);
          x = tx;
          y = ty;
        }
        img.dataset.shown = "";
      } else delete img.dataset.shown;
    };
    const move = (e: PointerEvent) => on && place(e);
    document.addEventListener("pointerover", over);
    document.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointermove", move);
    };
  }, []);

  // eslint-disable-next-line @next/next/no-img-element -- decorative, swapped per hover
  return <img ref={ref} className={s.peek} alt="" aria-hidden="true" decoding="async" />;
}
