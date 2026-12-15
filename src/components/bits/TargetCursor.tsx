"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import s from "./bits.module.css";

/*
  Four corner brackets that follow the pointer and lock onto whatever can be pressed, after React Bits'
  TargetCursor. The system cursor stays; this only frames the target, like a measuring caliper. Mouse only, motion
  allowed only, and it never takes a click.
*/
const TARGETS = "a, button, [role='tab'], [data-cursor]";

export function TargetCursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;

    const corners = Array.from(el.querySelectorAll<HTMLElement>("[data-corner]"));
    const label = el.querySelector<HTMLElement>("[data-cursor-label]")!;
    const pad = 8;
    const idle = 9;
    let target: HTMLElement | null = null;
    let px = -100;
    let py = -100;
    let shown = false;

    const xTo = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" });
    const place = (w: number, h: number, dur: number) => {
      const pos = [
        [-w, -h],
        [w, -h],
        [w, h],
        [-w, h],
      ];
      corners.forEach((c, i) => gsap.to(c, { x: pos[i][0], y: pos[i][1], duration: dur, ease: "power3.out" }));
    };
    place(idle, idle, 0);
    const spin = gsap.to(el, { rotate: 90, duration: 2.6, ease: "none", repeat: -1, paused: true });

    const lock = (t: HTMLElement) => {
      const r = t.getBoundingClientRect();
      spin.pause();
      gsap.to(el, { rotate: 0, duration: 0.25 });
      xTo(r.left + r.width / 2);
      yTo(r.top + r.height / 2);
      place(r.width / 2 + pad, r.height / 2 + pad, 0.3);
      const text = t.dataset.cursor || "";
      label.textContent = text;
      label.dataset.on = text ? "1" : "";
    };
    const release = () => {
      target = null;
      label.dataset.on = "";
      place(idle, idle, 0.3);
      spin.restart();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      px = e.clientX;
      py = e.clientY;
      if (!shown) {
        shown = true;
        gsap.set(el, { x: px, y: py });
        el.dataset.on = "1";
        spin.play();
      }
      const t = (e.target as Element | null)?.closest<HTMLElement>(TARGETS) ?? null;
      if (t !== target) {
        if (t) {
          target = t;
          lock(t);
        } else release();
      }
      if (!target) {
        xTo(px);
        yTo(py);
      }
    };
    const onScroll = () => target && lock(target);
    const onLeave = () => {
      el.dataset.on = "";
      shown = false;
    };
    const onDown = () => gsap.to(corners, { scale: 0.8, duration: 0.12 });
    const onUp = () => gsap.to(corners, { scale: 1, duration: 0.2 });

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      spin.kill();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <div ref={ref} className={s.cursor} aria-hidden="true">
      <span data-corner className={s.corner} data-k="tl" />
      <span data-corner className={s.corner} data-k="tr" />
      <span data-corner className={s.corner} data-k="br" />
      <span data-corner className={s.corner} data-k="bl" />
      <span data-cursor-label className={s.cursorLabel} />
    </div>
  );
}
