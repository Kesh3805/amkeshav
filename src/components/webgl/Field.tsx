"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { fragment, vertex } from "./fieldShader";
import s from "./Field.module.css";

/*
  The contour field behind the homepage's opening and every page head. Plain three.js, one shader, sized to its
  box. It only draws while on screen and while the tab is visible, caps the pixel ratio, and with reduced motion
  paints a single still frame. Without WebGL (or without JS) the CSS behind it draws the same lines, flat.

  `drive` lets a parent (the hero's scroll timeline) pull the field straight: drive.current.order goes 0 → 1. It
  can also place the hot contour: drive.current.seam is its height from the foot of the box, 0 → 1, so the hero can
  run the line exactly between the two lines of its title at any screen size. A page head passes `seamTo` instead,
  a selector for the element in its band whose top edge the hot contour should run along, so the line becomes that
  head's rule and never crosses its text.
*/

export type FieldDrive = { order: number; seam?: number };

const presets = {
  hero: { lines: 54, seam: 0.4, chaos: 1 },
  band: { lines: 34, seam: 0.3, chaos: 0.7 },
} as const;

function css(name: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return new THREE.Color(v || fallback);
}

export function Field({
  variant = "hero",
  drive,
  seamTo,
  className = "",
}: {
  variant?: keyof typeof presets;
  drive?: { current: FieldDrive };
  /** A selector, looked up in the field's parent, for the element whose top edge the hot contour runs along. */
  seamTo?: string;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const seam = useRef<number | null>(null);
  const repaint = useRef<(() => void) | null>(null);

  // Place the hot contour on the parent's rule: the CSS lines get it as --seam-top, the shader as uSeam.
  useEffect(() => {
    const el = box.current;
    const host = el?.parentElement;
    if (!el || !host || !seamTo) return;
    const place = () => {
      const t = host.querySelector<HTMLElement>(seamTo);
      if (!t) return;
      const r = el.getBoundingClientRect();
      const top = (t.getBoundingClientRect().top - r.top) / r.height;
      if (!(top > 0 && top < 1)) return;
      seam.current = 1 - top;
      el.style.setProperty("--seam-top", `${(top * 100).toFixed(3)}%`);
      repaint.current?.();
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(host);
    let alive = true;
    document.fonts?.ready.then(() => alive && place());
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, [seamTo]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const preset = presets[variant];

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: "high-performance" });
    } catch {
      return; // No WebGL: the CSS lines stay.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, variant === "hero" ? 1.75 : 1.5));
    const canvas = renderer.domElement;
    canvas.className = s.canvas;
    canvas.setAttribute("aria-hidden", "true");
    el.appendChild(canvas);

    const uniforms = {
      uRes: { value: new THREE.Vector2(1, 1) },
      uTime: { value: 12.0 },
      uMouse: { value: new THREE.Vector2(0.7, 0.35) },
      uMouseOn: { value: 0 },
      uOrder: { value: 0 },
      uSeam: { value: preset.seam as number },
      uLines: { value: preset.lines },
      uChaos: { value: preset.chaos },
      uBg: { value: css("--night", "#0b0b0c") },
      uInk: { value: css("--night-ink", "#f2f1ed") },
      uHot: { value: css("--hot", "#ff5b1f") },
    };
    const scene = new THREE.Scene();
    const camera = new THREE.Camera();
    // One triangle that covers the screen.
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
    const material = new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms });
    scene.add(new THREE.Mesh(geometry, material));

    const size = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h, false);
      uniforms.uRes.value.set(w, h);
    };
    size();

    let visible = true;
    let raf = 0;
    const target = new THREE.Vector2(0.7, 0.35);
    let mouseOn = 0;
    let last = performance.now();

    const frame = () => {
      raf = 0;
      if (!visible || document.hidden) return;
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      uniforms.uTime.value += dt;
      uniforms.uMouse.value.lerp(target, 1 - Math.pow(0.001, dt));
      uniforms.uMouseOn.value += (mouseOn - uniforms.uMouseOn.value) * (1 - Math.pow(0.02, dt));
      if (drive) {
        uniforms.uOrder.value = drive.current.order;
        if (drive.current.seam !== undefined) uniforms.uSeam.value = drive.current.seam;
      }
      if (seam.current !== null) uniforms.uSeam.value = seam.current;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (still) {
        if (drive?.current.seam !== undefined) uniforms.uSeam.value = drive.current.seam;
        if (seam.current !== null) uniforms.uSeam.value = seam.current;
        return void renderer.render(scene, camera);
      }
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
    });
    io.observe(el);

    const ro = new ResizeObserver(() => {
      size();
      if (still) renderer.render(scene, camera);
    });
    ro.observe(el);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      mouseOn = inside ? 1 : 0;
      if (inside) target.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
    };
    const onVis = () => !document.hidden && start();
    if (!still) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("visibilitychange", onVis);
    }

    // A placed seam repaints a still frame at once; a moving field picks it up on its next frame.
    repaint.current = () => still && start();
    if (seam.current !== null) uniforms.uSeam.value = seam.current;
    // Paint once straight away so the canvas never shows black, then fade it in over the CSS lines.
    renderer.render(scene, camera);
    el.dataset.gl = "on";
    start();
    // A still frame is painted once; paint it again after the fonts settle, when a parent may have moved the seam.
    let alive = true;
    if (still) document.fonts?.ready.then(() => requestAnimationFrame(() => alive && start()));

    return () => {
      alive = false;
      repaint.current = null;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      canvas.remove();
      delete el.dataset.gl;
    };
  }, [variant, drive]);

  return <div ref={box} className={`${s.field} ${className}`} data-variant={variant} aria-hidden="true" />;
}
