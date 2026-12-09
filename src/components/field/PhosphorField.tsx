"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import s from "./PhosphorField.module.css";

/*
  The phosphor field: one canvas over the whole site, holding a few thousand lit dots. Most of the time they drift as
  faint dust. When a shape the page marks with data-field comes into view, the dust condenses into it:

    name   the heading's own text, as a dithered dot matrix (the hero)
    graph  an SVG path, as a glowing ribbon that follows the replay's progress (Figure 1)
    wall   one block of dots per experiment, lit by its verdict (Research)
    mark   a wordmark
    scene  a photograph as a halftone, with the wordmark inside it lit full (the footer)

  and dissolves again as it leaves. While dots condense, rows break into bands that slide sideways and the canvas
  keeps a short afterglow, so arrivals smear like dropped video frames. The cursor presses into the dots and they
  spring back.

  The real text stays in the DOM. The field only switches itself on (data-field="on" on <html>, which makes the marked
  text transparent) when WebGL works and motion is allowed; otherwise the page shows its plain fallbacks.
*/

type Kind = "name" | "graph" | "wall" | "mark" | "scene";

type Shape = {
  el: Element;
  kind: Kind;
  /** Per particle: target in document coordinates, brightness (-1 = stays dust), accent, dot size, progress along x. */
  x: Float32Array;
  y: Float32Array;
  b: Float32Array;
  c: Float32Array;
  size: number;
  u: Float32Array;
  /** Where the element sat (page coordinates) when it was sampled; the dots follow it from there. */
  ox: number;
  oy: number;
};

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

function hash(a: number, b: number) {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rgb(v: string, fallback: number[]) {
  const m = v.match(/\d+(\.\d+)?/g);
  return m ? [Number(m[0]) / 255, Number(m[1]) / 255, Number(m[2]) / 255] : fallback;
}

type Sample = { x: number; y: number; b: number; c: number; u: number };

/** The element's text, line by line as the browser set it, so a title that wraps keeps its lines. */
function textLines(el: HTMLElement) {
  const lines: { text: string; left: number; top: number; right: number; height: number }[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const str = node.textContent ?? "";
    const re = /\S+/g;
    for (let m = re.exec(str); m; m = re.exec(str)) {
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      const r = range.getBoundingClientRect();
      const line = lines.find((l) => Math.abs(l.top - r.top) < r.height / 2);
      if (line) {
        line.text += " " + m[0];
        line.right = r.right;
      } else lines.push({ text: m[0], left: r.left, top: r.top, right: r.right, height: r.height });
    }
  }
  return lines;
}

/** The element's text, rasterised in its own font, as dithered lit cells one gap apart. */
function sampleText(el: HTMLElement, gapFor: (size: number) => number): { pts: Sample[]; gap: number } {
  const cs = getComputedStyle(el);
  const size = parseFloat(cs.fontSize);
  const gap = gapFor(size);
  const lines = textLines(el);
  if (!lines.length) return { pts: [], gap };
  const left = Math.min(...lines.map((l) => l.left));
  const top = Math.min(...lines.map((l) => l.top));
  const right = Math.max(...lines.map((l) => l.right));
  const bottom = Math.max(...lines.map((l) => l.top + l.height));
  const cols = Math.ceil((right - left + size * 0.3) / gap);
  const rows = Math.ceil((bottom - top) / gap);
  if (!cols || !rows) return { pts: [], gap };
  const c = document.createElement("canvas");
  c.width = cols;
  c.height = rows;
  const x = c.getContext("2d", { willReadFrequently: true })!;
  x.fillStyle = "#fff";
  x.font = `${cs.fontStyle} ${cs.fontWeight} ${size / gap}px ${cs.fontFamily}`;
  const ls = parseFloat(cs.letterSpacing);
  if ("letterSpacing" in x && !Number.isNaN(ls)) (x as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${ls / gap}px`;
  for (const l of lines) {
    const m = x.measureText(l.text);
    const asc = m.fontBoundingBoxAscent ?? (size / gap) * 0.8;
    const desc = m.fontBoundingBoxDescent ?? (size / gap) * 0.2;
    x.fillText(l.text, (l.left - left) / gap, (l.top - top) / gap + (l.height / gap - (asc + desc)) / 2 + asc);
  }
  const data = x.getImageData(0, 0, cols, rows).data;
  const ox = left + scrollX;
  const oy = top + scrollY;
  const pts: Sample[] = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const cov = data[(j * cols + i) * 4 + 3] / 255;
      if (cov < 0.05) continue;
      // Brighter toward the top of the letters, so the dither has a gradient to work through.
      const lum = cov * Math.min(1, 0.62 + 0.5 * (1 - j / rows));
      if (lum <= BAYER[(i & 3) + ((j & 3) << 2)] * 0.9) continue;
      pts.push({ x: ox + i * gap + gap / 2, y: oy + j * gap + gap / 2, b: 0.55 + 0.45 * lum, c: 0, u: i / cols });
    }
  }
  return { pts, gap };
}

/** A path, as a ribbon of dots a few rows thick, in page coordinates. */
function samplePath(el: SVGGeometryElement): { pts: Sample[]; gap: number } {
  const svg = el.ownerSVGElement;
  const ctm = el.getScreenCTM();
  if (!svg || !ctm) return { pts: [], gap: 4 };
  const len = el.getTotalLength();
  const scale = Math.hypot(ctm.a, ctm.b);
  const gap = 3.5;
  const steps = Math.ceil((len * scale) / gap);
  const box = svg.viewBox.baseVal;
  const refutedAt = Number((el.closest("[data-refuted-at]") as HTMLElement | null)?.dataset.refutedAt ?? 2);
  const pts: Sample[] = [];
  for (let k = 0; k <= steps; k++) {
    const p = el.getPointAtLength((k / steps) * len);
    const q = new DOMPoint(p.x, p.y).matrixTransform(ctm);
    const u = box.width ? p.x / box.width : 0;
    for (let w = -3; w <= 3; w++) {
      const fall = 1 - Math.abs(w) / 4;
      if (hash(k, w + 9) > fall + 0.15) continue;
      pts.push({ x: q.x + scrollX + (hash(k, w) - 0.5) * 2, y: q.y + scrollY + w * 3, b: 0.35 + 0.65 * fall, c: u >= refutedAt ? 1 : 0, u });
    }
  }
  return { pts, gap: 3 };
}

/** One block of dots per experiment: solid when it held, half when mixed, a dim accent outline when refuted. */
function sampleWall(el: Element): { pts: Sample[]; gap: number } {
  const pts: Sample[] = [];
  const gap = 4;
  el.querySelectorAll<HTMLElement>("[data-v]").forEach((cell, n) => {
    const r = cell.getBoundingClientRect();
    const v = cell.dataset.v;
    const cols = Math.floor(r.width / gap);
    const rows = Math.floor(r.height / gap);
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const edge = i === 0 || j === 0 || i === cols - 1 || j === rows - 1;
        let b = 0;
        let c = 0;
        if (v === "pos") b = 0.6 + 0.4 * (1 - j / rows);
        else if (v === "half") b = (i + j) % 2 === 0 ? 0.85 : 0;
        else if (v === "neg") {
          b = edge ? 0.9 : hash(i + n * 31, j) < 0.08 ? 0.5 : 0;
          c = 1;
        } else if (v === "struck") b = edge || i === j || i === rows - 1 - j ? 0.5 : 0;
        else b = edge ? 0.45 : 0;
        if (b > 0) pts.push({ x: r.left + scrollX + i * gap + gap / 2, y: r.top + scrollY + j * gap + gap / 2, b, c, u: 0 });
      }
    }
  });
  return { pts, gap };
}

const images = new Map<string, HTMLImageElement>();

/** The image, once it has loaded; until then, null, and a rescan when it arrives. */
function image(src: string, onLoad: () => void) {
  let img = images.get(src);
  if (!img) {
    img = new Image();
    img.decoding = "async";
    img.src = src;
    images.set(src, img);
  }
  if (img.complete && img.naturalWidth) return img;
  img.addEventListener("load", onLoad, { once: true });
  return null;
}

/**
 * A photograph as an ordered-dither halftone over the element's box (cover-fitted), with the element's
 * [data-field-text] child drawn into the same grid at full brightness and a dark margin cut around it, so the
 * wordmark sits inside the scene.
 */
function sampleScene(el: HTMLElement, onLoad: () => void): { pts: Sample[]; gap: number } {
  const r = el.getBoundingClientRect();
  const gap = Math.max(3, Math.min(6, Math.round(r.width / 250)));
  const cols = Math.floor(r.width / gap);
  const rows = Math.floor(r.height / gap);
  const src = el.dataset.src;
  const img = src ? image(src, onLoad) : null;
  if (!cols || !rows) return { pts: [], gap };
  const c = document.createElement("canvas");
  c.width = cols;
  c.height = rows;
  const x = c.getContext("2d", { willReadFrequently: true })!;
  x.fillStyle = "#000";
  x.fillRect(0, 0, cols, rows);
  if (img) {
    const k = Math.max(cols / img.naturalWidth, rows / img.naturalHeight);
    const w = img.naturalWidth * k;
    const h = img.naturalHeight * k;
    x.filter = "grayscale(1)";
    x.drawImage(img, (cols - w) / 2, (rows - h) / 2, w, h);
    x.filter = "none";
  }
  const lum = x.getImageData(0, 0, cols, rows).data;

  // The wordmark, on its own layer of the same grid.
  const label = el.querySelector<HTMLElement>("[data-field-text]");
  let ink: Uint8ClampedArray | null = null;
  if (label) {
    const cs = getComputedStyle(label);
    const size = parseFloat(cs.fontSize);
    const range = document.createRange();
    range.selectNodeContents(label);
    const tr = range.getBoundingClientRect();
    x.clearRect(0, 0, cols, rows);
    x.fillStyle = "#fff";
    x.font = `${cs.fontStyle} ${cs.fontWeight} ${size / gap}px ${cs.fontFamily}`;
    const ls = parseFloat(cs.letterSpacing);
    if ("letterSpacing" in x && !Number.isNaN(ls)) (x as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${ls / gap}px`;
    const text = (label.textContent ?? "").trim();
    const m = x.measureText(text);
    const asc = m.fontBoundingBoxAscent ?? (size / gap) * 0.8;
    const desc = m.fontBoundingBoxDescent ?? (size / gap) * 0.2;
    const top = (tr.top - r.top) / gap;
    x.fillText(text, (tr.left - r.left) / gap, top + (tr.height / gap - (asc + desc)) / 2 + asc);
    ink = x.getImageData(0, 0, cols, rows).data;
  }

  const ox = r.left + scrollX;
  const oy = r.top + scrollY;
  const pts: Sample[] = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const at = (j * cols + i) * 4;
      const t = ink ? ink[at + 3] / 255 : 0;
      const bayer = BAYER[(i & 3) + ((j & 3) << 2)];
      if (t > 0.35) {
        pts.push({ x: ox + i * gap + gap / 2, y: oy + j * gap + gap / 2, b: 1, c: 0, u: i / cols });
        continue;
      }
      // Keep a dark margin around the letters so they read against the picture.
      if (ink) {
        let near = false;
        for (let a = -2; a <= 2 && !near; a++)
          for (let b = -2; b <= 2 && !near; b++) {
            const ii = i + a;
            const jj = j + b;
            if (ii >= 0 && jj >= 0 && ii < cols && jj < rows && ink[(jj * cols + ii) * 4 + 3] > 90) near = true;
          }
        if (near) continue;
      }
      // Lift the shadows: the picture is mostly dark, and the dither needs midtones to work with.
      // A dot stands for a lit line of the plate. (In the light theme the plate prints inverted, as ink, so the
      // same cells are its dark lines.)
      const l = Math.pow(Math.min(1, Math.max(0, (lum[at] / 255 - 0.03) / 0.5)), 0.7);
      if (l <= bayer) continue;
      pts.push({ x: ox + i * gap + gap / 2, y: oy + j * gap + gap / 2, b: 0.22 + 0.5 * l, c: 0, u: i / cols });
    }
  }
  return { pts, gap };
}

const VERT = `#version 300 es
in vec2 aPos;
in float aB;
in float aC;
in float aS;
uniform vec2 uRes;
uniform float uDpr;
uniform float uSprite;
out float vB;
out float vC;
void main() {
  vec2 p = aPos / uRes * 2.0 - 1.0;
  gl_Position = vec4(p.x, -p.y, 0.0, 1.0);
  gl_PointSize = aS * uDpr * uSprite;
  vB = aB;
  vC = aC;
}`;

const FRAG = `#version 300 es
precision highp float;
in float vB;
in float vC;
uniform vec3 uInk;
uniform vec3 uAccent;
uniform float uSprite;
uniform float uGlow;
out vec4 o;
void main() {
  if (vB < 0.004) discard;
  float r = length(gl_PointCoord - 0.5) * 2.0 * uSprite;
  float core = smoothstep(0.86, 0.6, r);
  float halo = exp(-r * r * 0.9) * 0.32 * uGlow;
  float a = clamp((core + halo) * vB, 0.0, 1.0);
  vec3 col = mix(uInk, uAccent, vC);
  o = vec4(col * a, a);
}`;

const FADE_V = `#version 300 es
in vec2 aQ;
void main() { gl_Position = vec4(aQ, 0.0, 1.0); }`;
const FADE_F = `#version 300 es
precision mediump float;
uniform float uFade;
out vec4 o;
void main() { o = vec4(0.0, 0.0, 0.0, uFade); }`;

function program(gl: WebGL2RenderingContext, v: string, f: string) {
  const p = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, v],
    [gl.FRAGMENT_SHADER, f],
  ] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(p, sh);
  }
  gl.linkProgram(p);
  return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
}

export function PhosphorField() {
  const ref = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  const rescanRef = useRef<(burst: boolean) => void>(() => {});

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
    if (!gl) return;
    // A software renderer (no GPU, or a headless browser) can't keep up; the plain page is the better experience.
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    if (/swiftshader|llvmpipe|software|basic render/i.test(renderer)) return;
    const prog = program(gl, VERT, FRAG);
    const fade = program(gl, FADE_V, FADE_F);
    if (!prog || !fade) return;

    const root = document.documentElement;
    const N = innerWidth < 720 ? 8000 : 22000;
    const STRIDE = 5;

    // Live state, per particle.
    const px = new Float32Array(N);
    const py = new Float32Array(N);
    const vx = new Float32Array(N);
    const vy = new Float32Array(N);
    const pb = new Float32Array(N);
    const pc = new Float32Array(N);
    const ps = new Float32Array(N);
    // Dust: a home in the unit square, a drift speed, and how bright it is (most dust is dark).
    const dx = new Float32Array(N);
    const dy = new Float32Array(N);
    const dv = new Float32Array(N);
    const db = new Float32Array(N);
    // Each dot's turn to arrive: shapes fill in over a moment instead of all at once.
    const dl = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      dl[i] = Math.random();
      dx[i] = Math.random();
      dy[i] = Math.random();
      dv[i] = 4 + Math.random() * 10;
      const lit = Math.random();
      db[i] = lit < 0.16 ? 0.1 + 0.3 * Math.random() : 0;
      px[i] = dx[i] * innerWidth;
      py[i] = dy[i] * innerHeight;
      ps[i] = 2;
    }
    const buf = new Float32Array(N * STRIDE);

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW);
    const attr = (name: string, size: number, offset: number) => {
      const loc = gl.getAttribLocation(prog, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, STRIDE * 4, offset * 4);
    };
    attr("aPos", 2, 0);
    attr("aB", 1, 2);
    attr("aC", 1, 3);
    attr("aS", 1, 4);

    const qvao = gl.createVertexArray();
    gl.bindVertexArray(qvao);
    const qbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, qbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const qloc = gl.getAttribLocation(fade, "aQ");
    gl.enableVertexAttribArray(qloc);
    gl.vertexAttribPointer(qloc, 2, gl.FLOAT, false, 0, 0);

    const U = {
      res: gl.getUniformLocation(prog, "uRes"),
      dpr: gl.getUniformLocation(prog, "uDpr"),
      sprite: gl.getUniformLocation(prog, "uSprite"),
      ink: gl.getUniformLocation(prog, "uInk"),
      accent: gl.getUniformLocation(prog, "uAccent"),
      glow: gl.getUniformLocation(prog, "uGlow"),
      fade: gl.getUniformLocation(fade, "uFade"),
    };

    let W = 0;
    let H = 0;
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.75);
      W = innerWidth;
      H = innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    };

    let ink = [0.94, 0.925, 0.89];
    let accent = [1, 0.42, 0.24];
    let dark = true;
    const readColors = () => {
      const cs = getComputedStyle(root);
      ink = rgb(cs.getPropertyValue("--ink-rgb"), ink);
      accent = rgb(cs.getPropertyValue("--accent-rgb"), accent);
      dark = root.dataset.theme !== "light";
    };

    // ---- Shapes ----
    let shapes: Shape[] = [];
    const build = (el: Element): Shape | null => {
      const kind = (el as HTMLElement).dataset.field as Kind;
      let got: { pts: Sample[]; gap: number };
      if (kind === "name") got = sampleText(el as HTMLElement, (sz) => Math.max(3, Math.min(8, Math.round(sz / 60))));
      else if (kind === "mark") got = sampleText(el as HTMLElement, (sz) => Math.max(3, Math.min(7, Math.round(sz / 50))));
      else if (kind === "graph") got = samplePath(el as SVGGeometryElement);
      else if (kind === "wall") got = sampleWall(el);
      else if (kind === "scene") got = sampleScene(el as HTMLElement, () => later());
      else return null;
      const pts = got.pts;
      // Shuffle, so each dot flies in from somewhere unrelated to its neighbours.
      for (let i = pts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pts[i], pts[j]] = [pts[j], pts[i]];
      }
      // When a shape has more cells than there are dots, its brightest cells (a scene's lettering) go first.
      if (pts.length > N) pts.sort((a, b) => (b.b >= 1 ? 1 : 0) - (a.b >= 1 ? 1 : 0));
      const box = el.getBoundingClientRect();
      const sh: Shape = {
        el,
        kind,
        ox: box.left + scrollX,
        oy: box.top + scrollY,
        x: new Float32Array(N),
        y: new Float32Array(N),
        b: new Float32Array(N).fill(-1),
        c: new Float32Array(N),
        u: new Float32Array(N),
        size: got.gap * (kind === "graph" ? 0.8 : 0.78),
      };
      const n = Math.min(N, pts.length);
      for (let i = 0; i < n; i++) {
        sh.x[i] = pts[i].x;
        sh.y[i] = pts[i].y;
        sh.b[i] = pts[i].b;
        sh.c[i] = pts[i].c;
        sh.u[i] = pts[i].u;
      }
      return sh;
    };

    let cur: Shape | null = null;
    let lastShape: Shape | null = null;
    let lastShift = 0;
    let held = 0;
    let resolve = 0;
    let resolvedEl: Element | null = null;
    let w = 0;
    let burst = 0;
    const rescan = (withBurst: boolean) => {
      const prev = cur?.el;
      shapes = Array.from(document.querySelectorAll("[data-field]"))
        .filter((el) => el !== root)
        .map(build)
        .filter((x): x is Shape => !!x);
      cur = shapes.find((sh) => sh.el === prev) ?? null;
      if (!cur) w = 0;
      if (withBurst) burst = 1;
    };
    rescanRef.current = rescan;

    // ---- Input ----
    let mx = -9999;
    let my = -9999;
    let lastScroll = scrollY;
    let scrollVel = 0;
    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
    };
    const onLeave = () => {
      mx = my = -9999;
    };

    const visibility = (el: Element) => {
      const r = el.getBoundingClientRect();
      if (!r.height) return 0;
      const overlap = Math.max(0, Math.min(r.bottom, H) - Math.max(r.top, 0));
      const v = overlap / Math.min(r.height, H * 0.6);
      const t = Math.min(1, Math.max(0, (v - 0.35) / 0.55));
      return t * t * (3 - 2 * t);
    };

    let raf = 0;
    let t0 = performance.now();
    // Watchdog: if frames keep running slow, switch the field off and leave the plain page.
    let slow = 0;
    let frames = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const ms = now - t0;
      const dt = Math.min(3, ms / 16.67);
      t0 = now;
      if (document.visibilityState === "visible" && frames++ > 20) {
        // Frames far apart are a throttled or backgrounded tab, not a slow machine.
        if (ms < 250) slow = ms > 45 ? slow + 1 : Math.max(0, slow - 1);
        if (slow > 40) {
          stop();
          return;
        }
      }

      // Which shape the dust belongs to: the most visible one, once the last has let go.
      let best: Shape | null = null;
      let bestV = 0.08;
      for (const sh of shapes) {
        const v = visibility(sh.el);
        if (v > bestV) {
          bestV = v;
          best = sh;
        }
      }
      let goal = 0;
      if (best && best === cur) goal = bestV > 0.25 ? 1 : 0;
      else if (w < 0.02) {
        cur = best;
        goal = 0;
      }
      w += Math.sign(goal - w) * Math.min(Math.abs(goal - w), 0.022 * dt);

      const sy = scrollY;
      const dScroll = sy - lastScroll;
      lastScroll = sy;
      scrollVel += (Math.abs(dScroll) - scrollVel) * 0.2;
      burst *= 0.94;

      // Datamosh: bands of rows that break while the shape is half formed, while scrolling fast, or after a page change.
      const mosh = Math.min(1, Math.min(0.5, scrollVel / 120) + burst);
      const tick = Math.floor(now / 90);
      const bandH = 6 + (hash(tick, 7) * 40) | 0;

      // Follow the element itself, not the scroll: a sticky footer holds still while the page moves.
      let shiftX = 0;
      let shiftY = 0;
      let dTop = 0;
      if (cur) {
        const box = cur.el.getBoundingClientRect();
        shiftX = box.left - cur.ox;
        shiftY = box.top - cur.oy;
        dTop = cur === lastShape ? shiftY - lastShift : 0;
        lastShift = shiftY;
      }
      lastShape = cur;

      // A scene, once it has fully formed and held for a moment, resolves into its picture: the image dots fade as the
      // element's --resolve rises and CSS fades the real image in underneath.
      if (cur?.kind === "scene" && w > 0.97) held += dt;
      else held = 0;
      const resolveGoal = held > 40 ? 1 : 0;
      resolve += (resolveGoal - resolve) * Math.min(1, (resolveGoal ? 0.025 : 0.2) * dt);
      if (resolvedEl && resolvedEl !== cur?.el) {
        (resolvedEl as HTMLElement).style.removeProperty("--resolve");
        resolvedEl = null;
        resolve = 0;
      }
      if (cur?.kind === "scene") {
        (cur.el as HTMLElement).style.setProperty("--resolve", resolve.toFixed(3));
        resolvedEl = cur.el;
      }

      // The replay's progress, if the shape is Figure 1's trace.
      let progress = 1;
      if (cur?.kind === "graph") {
        const host = cur.el.closest("[data-progress]") as HTMLElement | null;
        progress = host ? Number(host.dataset.progress) : 1;
      }

      const k = 0.085 * dt;
      const damp = Math.pow(0.8, dt);
      const R = 120;
      const R2 = R * R;
      const csize = cur ? cur.size : 2;
      for (let i = 0; i < N; i++) {
        // Dust drifts up slowly and moves at a third of the scroll, so it reads as further away.
        let ddy = dy[i] * H - ((now / 1000) * dv[i] + sy * 0.3);
        ddy = ((ddy % H) + H) % H;
        const ddx = dx[i] * W + Math.sin(now / 2400 + i) * 6;

        let tx = ddx;
        let ty = ddy;
        let tb = dark ? db[i] : db[i] * 0.45;
        let tc = 0;
        let ts = 2;
        const sb = cur ? cur.b[i] : -1;
        let ww = 0;
        if (cur && sb >= 0) {
          ww = Math.min(1, Math.max(0, w * 1.7 - dl[i] * 0.7));
          ww = ww * ww * (3 - 2 * ww);
          const sx = cur.x[i] + shiftX;
          const syy = cur.y[i] + shiftY;
          // Dots in a shape move rigidly with it; the springs only handle changes of shape.
          py[i] += dTop * ww;
          tx = ddx + (sx - ddx) * ww;
          ty = ddy + (syy - ddy) * ww;
          let b = sb;
          if (cur.kind === "graph" && cur.u[i] > progress) b *= 0.1;
          if (resolve > 0 && b < 1) b *= 1 - resolve;
          tb = tb + (b - tb) * ww;
          tc = cur.c[i] * ww;
          ts = 2 + (csize - 2) * ww;
        }

        // A dot on its way in belongs to a broken band more often than one that has landed.
        const m = Math.max(mosh, ww > 0 && ww < 1 ? 0.55 : 0);
        if (m > 0.02) {
          const band = Math.floor(ty / bandH);
          if (hash(band, tick) < m * 0.5) {
            tx += (hash(band * 13, tick + 5) - 0.5) * m * W * 0.22;
            if (hash(band * 3, tick) < 0.35) tc = 1;
          }
        }

        // The cursor presses dots out of the way.
        const ex = px[i] - mx;
        const ey = py[i] - my;
        const d2 = ex * ex + ey * ey;
        if (d2 < R2) {
          const d = Math.sqrt(d2) + 0.001;
          const f = (1 - d / R) * (1 - d / R) * 7 * dt;
          vx[i] += (ex / d) * f;
          vy[i] += (ey / d) * f;
          tb *= 0.55 + 0.45 * (d / R);
        }

        vx[i] = (vx[i] + (tx - px[i]) * k) * damp;
        vy[i] = (vy[i] + (ty - py[i]) * k) * damp;
        px[i] += vx[i] * dt;
        py[i] += vy[i] * dt;
        pb[i] += (tb - pb[i]) * Math.min(1, 0.12 * dt);
        pc[i] += (tc - pc[i]) * Math.min(1, 0.3 * dt);
        ps[i] += (ts - ps[i]) * Math.min(1, 0.1 * dt);

        const o = i * STRIDE;
        buf[o] = px[i];
        buf[o + 1] = py[i];
        buf[o + 2] = pb[i];
        buf[o + 3] = pc[i];
        buf[o + 4] = ps[i];
      }

      // Phosphor decay: fade what is there instead of clearing it, so moving dots leave a short trail.
      gl.enable(gl.BLEND);
      gl.useProgram(fade);
      gl.bindVertexArray(qvao);
      gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1f(U.fade, dark ? 0.38 : 0.6);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf);
      gl.uniform2f(U.res, W, H);
      gl.uniform1f(U.dpr, dpr);
      gl.uniform1f(U.sprite, dark ? 2.4 : 1.2);
      gl.uniform1f(U.glow, dark ? 1 : 0);
      gl.uniform3f(U.ink, ink[0], ink[1], ink[2]);
      gl.uniform3f(U.accent, accent[0], accent[1], accent[2]);
      gl.drawArrays(gl.POINTS, 0, N);
    };

    let pending = 0;
    const later = () => {
      clearTimeout(pending);
      pending = window.setTimeout(() => rescan(false), 160);
    };
    const onResize = () => {
      resize();
      later();
    };
    const ro = new ResizeObserver(later);
    const mo = new MutationObserver(() => {
      readColors();
      later();
    });

    let cancelled = false;
    const stop = () => {
      cancelAnimationFrame(raf);
      clearTimeout(pending);
      ro.disconnect();
      mo.disconnect();
      removeEventListener("resize", onResize);
      removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      delete root.dataset.field;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      rescanRef.current = () => {};
    };
    document.fonts.ready.then(() => {
      if (cancelled) return;
      resize();
      readColors();
      root.dataset.field = "on";
      rescan(false);
      ro.observe(document.body);
      mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
      addEventListener("resize", onResize);
      addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
      raf = requestAnimationFrame(frame);
    });

    return () => {
      cancelled = true;
      stop();
    };
  }, []);

  // A new page: find its shapes once it has painted, and break the field up on the way there.
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => rescanRef.current(true)));
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return <canvas ref={ref} className={s.field} aria-hidden="true" />;
}
