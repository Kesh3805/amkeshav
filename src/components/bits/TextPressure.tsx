"use client";

import { useEffect, useRef } from "react";
import s from "./bits.module.css";

/*
  Lettering that leans into the pointer on Archivo's width and weight axes, after React Bits' TextPressure. The
  letter nearest the pointer opens to the widest, heaviest cut and its neighbours ease off with distance. Only
  runs for a mouse, with motion allowed, while the word is on screen; otherwise it is plain wide lettering.
*/
export function TextPressure({ text, className = "", label }: { text: string; className?: string; label?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const chars = Array.from(el.querySelectorAll<HTMLElement>("[data-c]"));
    const now = chars.map(() => ({ w: 100, g: 700 }));
    const mouse = { x: -9999, y: -9999 };
    let raf = 0;
    let onScreen = false;

    const loop = () => {
      raf = 0;
      if (!onScreen || mouse.x < -9000) return; // rests on the CSS cut until the pointer first moves
      let moving = false;
      chars.forEach((c, i) => {
        const r = c.getBoundingClientRect();
        const d = Math.hypot(mouse.x - (r.left + r.width / 2), mouse.y - (r.top + r.height / 2));
        const reach = Math.max(window.innerWidth * 0.32, 260);
        const k = Math.max(0, 1 - d / reach);
        const tw = 84 + k * 41; // wdth 84 → 125
        const tg = 520 + k * 380; // wght 520 → 900
        now[i].w += (tw - now[i].w) * 0.14;
        now[i].g += (tg - now[i].g) * 0.14;
        if (Math.abs(tw - now[i].w) > 0.2) moving = true;
        c.style.fontVariationSettings = `"wdth" ${now[i].w.toFixed(1)}, "wght" ${now[i].g.toFixed(0)}`;
      });
      if (moving) raf = requestAnimationFrame(loop);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      kick();
    };
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen) kick();
    });
    io.observe(el);
    window.addEventListener("pointermove", onMove, { passive: true });
    el.dataset.pressure = "on";
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      chars.forEach((c) => (c.style.fontVariationSettings = ""));
      delete el.dataset.pressure;
    };
  }, []);

  return (
    <span ref={ref} className={`${s.pressure} ${className}`} aria-label={label ?? text} role="img">
      {[...text].map((ch, i) => (
        <span key={i} data-c aria-hidden="true" className={s.pressureChar}>
          {ch}
        </span>
      ))}
    </span>
  );
}
