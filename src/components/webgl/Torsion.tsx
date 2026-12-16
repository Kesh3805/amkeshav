"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { State } from "@/components/exhibition/Specimens";
import { fragment, vertex } from "./torsionShader";
import s from "./Torsion.module.css";

/*
  The homepage's wall of blades, one per registered experiment, in the order the log lists them. One that held
  barely turns, an open one turns part way, a failed one turns hardest. The pointer knocks the blades it passes and
  they swing back; scrolling closes the wall, except the failures, which stay turned: they stay on the record.

  Plain three.js, one instanced plane. It only draws while on screen and the tab is visible. Reduced motion gets one
  still frame, repainted when something moves the seam or the size. Without WebGL the CSS behind it stands.

  `drive` is the hero's handle: order 0 → 1 closes the wall, open 0 → 1 is the first turn on load, and seam is the
  strip's height from the foot of the box, so it runs exactly between the two halves of the title.
*/

export type TorsionDrive = { order: number; open: number; seam: number };

/** A blade's turn at the foot of the wall, in degrees: by outcome, with a little of its own so no two match. */
function restAngle(state: State, i: number) {
  const own = Math.abs(Math.sin((i + 1) * 12.9898) * 43758.5453) % 1;
  const side = Math.abs(Math.sin((i + 1) * 78.233) * 12543.123) % 1 > 0.42 ? 1 : -1;
  const deg = state === "failed" ? 118 + own * 52 : state === "open" ? 44 + own * 26 : 9 + own * 9;
  return side * THREE.MathUtils.degToRad(deg);
}

function css(name: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  // three.js reads a CSS colour into linear light; this shader writes straight to the screen, so take sRGB back.
  return new THREE.Color(v || fallback).convertLinearToSRGB();
}

export function Torsion({ states, drive }: { states: State[]; drive: { current: TorsionDrive } }) {
  const box = useRef<HTMLDivElement>(null);
  const key = states.join();

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const list = key.split(",") as State[];
    const count = list.length;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const handle = drive.current;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    } catch {
      return; // No WebGL: the CSS wall stays.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    const canvas = renderer.domElement;
    canvas.className = s.canvas;
    canvas.setAttribute("aria-hidden", "true");
    el.appendChild(canvas);

    const night = css("--night", "#0b0b0c");
    renderer.setClearColor(night.clone().convertSRGBToLinear(), 1);
    const uniforms = {
      uRes: { value: new THREE.Vector2(1, 1) },
      uCount: { value: count },
      uPitch: { value: 1 },
      uSeam: { value: handle.seam },
      uTime: { value: 0 },
      uOrder: { value: 0 },
      uOpen: { value: 1 },
      uBg: { value: night },
      uInk: { value: css("--night-ink", "#f2f1ed") },
      uHot: { value: css("--hot", "#ff5b1f") },
    };

    const plane = new THREE.PlaneGeometry(1, 1, 1, 72);
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.index = plane.index;
    geometry.setAttribute("position", plane.getAttribute("position"));
    geometry.setAttribute("uv", plane.getAttribute("uv"));
    geometry.instanceCount = count;
    const each = (f: (state: State, i: number) => number) =>
      new THREE.InstancedBufferAttribute(Float32Array.from(list, f), 1);
    geometry.setAttribute("aIndex", each((_, i) => i));
    geometry.setAttribute("aRest", each(restAngle));
    geometry.setAttribute("aKeep", each((state) => (state === "failed" ? 1 : 0)));
    const swing = each(() => 0).setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute("aSwing", swing);

    const material = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false; // Placed in the vertex shader, so its own bounds mean nothing.
    const scene = new THREE.Scene();
    scene.add(mesh);
    const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -1000, 1000);

    const size = () => {
      const w = Math.max(el.clientWidth, 1);
      const h = Math.max(el.clientHeight, 1);
      renderer.setSize(w, h, false);
      camera.right = w;
      camera.top = h;
      camera.updateProjectionMatrix();
      uniforms.uRes.value.set(w, h);
      uniforms.uPitch.value = w / count;
    };
    const paint = () => {
      uniforms.uSeam.value = handle.seam;
      uniforms.uOrder.value = handle.order;
      uniforms.uOpen.value = handle.open;
      renderer.render(scene, camera);
    };
    size();

    // Each blade hangs on a light spring: a passing pointer knocks it, and it swings back past centre and settles.
    const speed = new Float32Array(count);
    const push = new Float32Array(count);
    const turn = swing.array as Float32Array;
    const settle = (dt: number) => {
      for (let i = 0; i < count; i++) {
        speed[i] += push[i];
        push[i] = 0;
        speed[i] += (-46 * turn[i] - 2.8 * speed[i]) * dt;
        turn[i] = THREE.MathUtils.clamp(turn[i] + speed[i] * dt, -1.1, 1.1);
      }
      swing.needsUpdate = true;
    };

    let visible = true;
    let raf = 0;
    let last = performance.now();
    const frame = () => {
      raf = 0;
      if (!visible || document.hidden) return;
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      uniforms.uTime.value += dt;
      settle(dt);
      paint();
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (still) return paint();
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    // The hero says when it has moved the strip; a still frame has no loop to notice by itself.
    const onSeam = () => still && paint();
    el.addEventListener("seam", onSeam);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
    });
    io.observe(el);
    const ro = new ResizeObserver(() => {
      size();
      paint();
    });
    ro.observe(el);

    let px: number | null = null;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      if (e.clientY < r.top || e.clientY > r.bottom) return void (px = null);
      const pitch = r.width / count;
      if (px !== null) {
        const knock = THREE.MathUtils.clamp((x - px) / pitch, -1.5, 1.5);
        for (let i = 0; i < count; i++) {
          const away = (x - (i + 0.5) * pitch) / (pitch * 1.5);
          push[i] += knock * 5.2 * Math.exp(-away * away);
        }
      }
      px = x;
    };
    const onVis = () => !document.hidden && start();
    if (!still) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("visibilitychange", onVis);
    }

    paint();
    el.dataset.gl = "on";
    start();

    return () => {
      el.removeEventListener("seam", onSeam);
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
      plane.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      canvas.remove();
      delete el.dataset.gl;
    };
  }, [key, drive]);

  return <div ref={box} className={s.torsion} data-torsion aria-hidden="true" />;
}
