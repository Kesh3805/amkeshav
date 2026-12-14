"use client";

import { useEffect, useRef } from "react";
import s from "./kit.module.css";

/*
  A halftone field of dots behind the hero. Dots swell and warm towards the hot colour near the pointer, a slow
  swell rolls across them at rest, and a press sends a ring out through the field. After Kokonut UI's Dot Field,
  written from scratch for this site on a 2D canvas. Without scripts the CSS draws the same grid, still; with
  reduced motion the field is drawn once and does not move. It pauses when off screen or in a hidden tab.
*/
export function DotField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gap = 22;
    let w = 0,
      h = 0,
      dpr = 1,
      raf = 0,
      visible = true;
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    const rings: { x: number; y: number; t: number }[] = [];
    const ink = [11, 11, 12];
    const hot = [255, 91, 31];

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (still) draw(0);
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, w, h);
      pointer.x += (pointer.tx - pointer.x) * 0.14;
      pointer.y += (pointer.ty - pointer.y) * 0.14;
      const t = time / 1000;
      for (let i = rings.length - 1; i >= 0; i--) if (t - rings[i].t > 2.4) rings.splice(i, 1);
      const cols = Math.ceil(w / gap) + 1;
      const rows = Math.ceil(h / gap) + 1;
      for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
          let x = gx * gap + (gy % 2 ? gap / 2 : 0);
          let y = gy * gap;
          // the resting swell
          let k = still ? 0 : 0.5 + 0.5 * Math.sin(gx * 0.18 + gy * 0.11 - t * 0.9);
          k *= 0.35;
          // the pointer
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const d = Math.hypot(dx, dy);
          let heat = 0;
          if (d < 170) {
            const f = 1 - d / 170;
            heat = f * f;
            x += (dx / (d || 1)) * f * 7;
            y += (dy / (d || 1)) * f * 7;
          }
          // rings from presses
          for (const r of rings) {
            const age = t - r.t;
            const rad = age * 520;
            const band = Math.abs(Math.hypot(x - r.x, y - r.y) - rad);
            if (band < 40) heat = Math.max(heat, (1 - band / 40) * (1 - age / 2.4));
          }
          const radius = 1.1 + k * 1.1 + heat * 2.6;
          const a = 0.16 + k * 0.12 + heat * 0.7;
          const c = ink.map((v, j) => Math.round(v + (hot[j] - v) * heat));
          ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${a})`;
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const loop = (time: number) => {
      draw(time);
      raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => {
      if (!still && !raf && visible && !document.hidden) raf = requestAnimationFrame(loop);
    };

    const host = canvas.parentElement!;
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.tx = e.clientX - r.left;
      pointer.ty = e.clientY - r.top;
      if (pointer.x < -999) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
      }
    };
    const onLeave = () => {
      pointer.tx = pointer.ty = -9999;
    };
    const onDown = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      rings.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() / 1000 });
      if (rings.length > 4) rings.shift();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      wake();
    });
    io.observe(canvas);
    resize();
    canvas.dataset.ready = "true";
    if (!still) {
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerleave", onLeave);
      host.addEventListener("pointerdown", onDown);
      document.addEventListener("visibilitychange", wake);
      wake();
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerdown", onDown);
      document.removeEventListener("visibilitychange", wake);
    };
  }, []);

  return <canvas ref={ref} className={s.dots} aria-hidden="true" />;
}
