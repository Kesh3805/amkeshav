"use client";

import { useEffect, useRef } from "react";
import s from "./Home.module.css";

/*
 * The hero's ground: a contour map of a slowly drifting noise field, drawn in a WebGL2 fragment
 * shader. It runs by itself. A soft rise wanders across it, and follows the mouse when there is
 * one, so the lines part around the pointer. Every fifth line is an index contour in the accent.
 * With reduced motion it draws one still frame; without WebGL2 the canvas stays empty.
 */

const vert = `#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

const frag = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uRise;
uniform float uLift;
uniform float uReveal;
uniform vec3 uInk;
uniform vec3 uAccent;
out vec4 o;

vec2 grad(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(dot(grad(i), f), dot(grad(i + vec2(1, 0)), f - vec2(1, 0)), u.x),
             mix(dot(grad(i + vec2(0, 1)), f - vec2(0, 1)), dot(grad(i + vec2(1, 1)), f - vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float a = 0.5, v = 0.0;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int k = 0; k < 4; k++) { v += a * noise(p); p = m * p; a *= 0.5; }
  return v;
}

void main() {
  float span = max(uRes.x, uRes.y);
  vec2 p = gl_FragCoord.xy / span * 2.4;
  float t = uTime * 0.03;
  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3 - t)));
  float h = fbm(p + 1.3 * q + vec2(0.6 * t, 0.0));
  vec2 d = (gl_FragCoord.xy - uRise) / min(uRes.x, uRes.y);
  h += uLift * 0.3 * exp(-dot(d, d) * 14.0);

  float v = h * 24.0;
  float dist = abs(fract(v - 0.5) - 0.5) / max(fwidth(v), 1e-4);
  bool major = mod(floor(v + 0.5), 5.0) == 0.0;
  float line = major ? 1.0 - smoothstep(0.6, 1.6, dist) : 1.0 - smoothstep(0.0, 1.0, dist);

  // The lines draw in from the top right on arrival.
  vec2 uv = gl_FragCoord.xy / uRes;
  float r = length((uv - vec2(1.0, 1.0)) * vec2(uRes.x / span, uRes.y / span));
  float shown = smoothstep(r, r + 0.25, uReveal * 1.6);

  float a = line * shown * (major ? 0.8 : 0.26);
  o = vec4((major ? uAccent : uInk) * a, a);
}`;

function rgb(token: string): [number, number, number] {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(token).trim().replace("#", "");
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex;
  const n = Number.parseInt(full, 16);
  if (Number.isNaN(n)) return [0.5, 0.5, 0.5];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  return sh;
}

export function Contour() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl2", { antialias: false, premultipliedAlpha: true });
    if (!canvas || !gl) return;

    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, vert));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, frag));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = (name: string) => gl.getUniformLocation(prog, name);
    const uRes = u("uRes"), uTime = u("uTime"), uRise = u("uRise"), uLift = u("uLift");
    const uReveal = u("uReveal"), uInk = u("uInk"), uAccent = u("uAccent");

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const host = canvas.parentElement!;
    let w = 0, h = 0, dpr = 1;
    // The rise glides toward its target; the pointer, when there is one, is the target.
    const rise = { x: 0, y: 0, lift: 0.7 };
    const pointer = { x: 0, y: 0, on: false };
    const born = performance.now();
    let raf = 0, visible = true;

    const colours = () => {
      gl.uniform3fv(uInk, rgb("--ink"));
      gl.uniform3fv(uAccent, rgb("--accent"));
    };

    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
    };

    const draw = (now: number) => {
      const sec = (now - born) / 1000;
      const moving = !still.matches;
      let tx = w * (0.62 + 0.22 * Math.sin(sec * 0.13));
      let ty = h * (0.55 + 0.25 * Math.sin(sec * 0.09 + 1.7));
      let lift = 0.7;
      if (pointer.on && moving) {
        tx = pointer.x * dpr;
        ty = h - pointer.y * dpr;
        lift = 1;
      }
      if (!moving || rise.x === 0) Object.assign(rise, { x: tx, y: ty, lift });
      rise.x += (tx - rise.x) * 0.05;
      rise.y += (ty - rise.y) * 0.05;
      rise.lift += (lift - rise.lift) * 0.05;
      gl.uniform1f(uTime, moving ? 40 + sec : 40);
      gl.uniform2f(uRise, rise.x, rise.y);
      gl.uniform1f(uLift, rise.lift);
      gl.uniform1f(uReveal, moving ? Math.min(1, sec / 1.8) : 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now: number) => {
      draw(now);
      raf = !still.matches && visible && !document.hidden ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      pointer.x = e.clientX - box.left;
      pointer.y = e.clientY - box.top;
      pointer.on = pointer.y >= 0 && pointer.y <= box.height;
    };
    const leave = () => (pointer.on = false);

    size();
    colours();
    wake();

    const resized = new ResizeObserver(() => {
      size();
      wake();
    });
    resized.observe(canvas);
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) wake();
    });
    seen.observe(canvas);
    const themed = new MutationObserver(() => {
      colours();
      wake();
    });
    themed.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", wake);
    still.addEventListener("change", wake);

    return () => {
      cancelAnimationFrame(raf);
      resized.disconnect();
      seen.disconnect();
      themed.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", wake);
      still.removeEventListener("change", wake);
      // Free what this effect made, but keep the context: a remount asks the same canvas for it again.
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, []);

  return <canvas ref={ref} className={s.field} aria-hidden="true" />;
}
