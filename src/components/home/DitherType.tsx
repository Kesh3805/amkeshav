"use client";

import { useEffect, useRef, type ElementType } from "react";
import s from "./DitherType.module.css";

/*
  Display type drawn as a phosphor screen. The real heading stays in the DOM (it is what screen readers, search
  and the no-JS page get); once a canvas is drawing, its glyphs go transparent and the canvas shows the same words
  as an ordered (Bayer) dither of lit cells behind a dot mask.

  Scroll drives the corruption: as the type enters from below or leaves past the top, rows break into bands that
  slide sideways, cells smear along the row like dropped keyframes, and an accent ghost splits off. Lit cells fade
  rather than vanish, so the screen keeps a short afterglow. With reduced motion it draws once, clean, and only
  redraws on resize or theme change.
*/

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

/** A small integer hash, so the same band breaks the same way for the same scroll position. */
function hash(a: number, b: number) {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rgb(color: string) {
  const m = color.match(/\d+(\.\d+)?/g);
  return m ? [Number(m[0]), Number(m[1]), Number(m[2])] : [240, 236, 227];
}

type Props = {
  text: string;
  as?: ElementType;
  id?: string;
  className?: string;
  /** How the scroll position maps to corruption: the hero breaks up as it leaves, headings as they arrive. */
  mode?: "leave" | "pass";
};

export function DitherType({ text, as: Tag = "h2", id, className, mode = "pass" }: Props) {
  const ref = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = ref.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const src = document.createElement("canvas");
    const sctx = src.getContext("2d", { willReadFrequently: true })!;
    const out = document.createElement("canvas");
    const octx = out.getContext("2d")!;
    const ghost = document.createElement("canvas");
    const gctx = ghost.getContext("2d")!;

    let cols = 0;
    let rows = 0;
    let cell = 4;
    let bleed = 0;
    let coverage = new Float32Array(0);
    let ink = [240, 236, 227];
    let accent = [255, 106, 61];
    let visible = false;
    let raf = 0;
    let lastMosh = -1;
    let settle = 0;

    const layout = () => {
      const cs = getComputedStyle(host);
      const size = parseFloat(cs.fontSize);
      cell = Math.max(3, Math.round(size / 52));
      bleed = Math.round(size * 0.35);
      const w = host.clientWidth + bleed * 2;
      const h = host.clientHeight;
      cols = Math.max(1, Math.ceil(w / cell));
      rows = Math.max(1, Math.ceil(h / cell));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cols * cell * dpr);
      canvas.height = Math.round(rows * cell * dpr);
      canvas.style.width = `${cols * cell}px`;
      canvas.style.height = `${rows * cell}px`;
      canvas.style.left = `${-bleed}px`;
      host.style.setProperty("--cell", `${cell}px`);

      // Rasterise the heading at one pixel per cell, in its own font, where it sits in the box.
      src.width = cols;
      src.height = rows;
      sctx.clearRect(0, 0, cols, rows);
      sctx.fillStyle = "#fff";
      sctx.textBaseline = "alphabetic";
      sctx.font = `${cs.fontStyle} ${cs.fontWeight} ${size / cell}px ${cs.fontFamily}`;
      const ls = parseFloat(cs.letterSpacing);
      if ("letterSpacing" in sctx && !Number.isNaN(ls)) (sctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${ls / cell}px`;
      const range = document.createRange();
      range.selectNodeContents(host.firstElementChild ?? host);
      const r = range.getBoundingClientRect();
      const hostBox = host.getBoundingClientRect();
      const metrics = sctx.measureText(text);
      const x = (r.left - hostBox.left + bleed) / cell;
      const top = (r.top - hostBox.top) / cell;
      const lineH = r.height / cell;
      const asc = metrics.fontBoundingBoxAscent ?? (size / cell) * 0.8;
      const desc = metrics.fontBoundingBoxDescent ?? (size / cell) * 0.2;
      const y = top + (lineH - (asc + desc)) / 2 + asc;
      sctx.fillText(text, x, y);
      const data = sctx.getImageData(0, 0, cols, rows).data;
      coverage = new Float32Array(cols * rows);
      for (let i = 0; i < cols * rows; i++) coverage[i] = data[i * 4 + 3] / 255;

      out.width = ghost.width = cols;
      out.height = ghost.height = rows;
      lastMosh = -1;
    };

    const readColors = () => {
      const root = getComputedStyle(document.documentElement);
      ink = rgb(root.getPropertyValue("--ink-rgb"));
      accent = rgb(root.getPropertyValue("--accent-rgb"));
    };

    /** 0 when the type sits mid-screen, rising toward 1 as it enters from the bottom or leaves at the top. */
    const corruption = () => {
      if (still) return 0;
      const b = host.getBoundingClientRect();
      const vh = window.innerHeight;
      if (mode === "leave") return Math.min(1, Math.max(0, window.scrollY / (vh * 0.55)));
      const enter = 1 - (vh - b.top) / (vh * 0.45);
      const leave = 1 - b.bottom / (vh * 0.35);
      return Math.min(1, Math.max(0, enter, leave));
    };

    const draw = (t: number) => {
      const m = corruption();
      const tick = still ? 0 : Math.floor(t / 90);
      const img = octx.createImageData(cols, rows);
      const gimg = gctx.createImageData(cols, rows);
      const px = img.data;
      const gp = gimg.data;
      const shimmer = still ? 0 : t / 1400;
      let band = 0;
      let bandEnd = 0;
      let dx = 0;
      let smear = 0;
      for (let y = 0; y < rows; y++) {
        if (y >= bandEnd) {
          band++;
          const h0 = hash(band, tick);
          bandEnd = y + 1 + Math.floor(h0 * (2 + m * 9));
          const broken = hash(band * 7, tick + 3) < m * 0.85;
          dx = broken ? Math.round((hash(band * 13, tick + 5) - 0.5) * m * cols * 0.28) : 0;
          smear = broken && hash(band * 17, tick + 9) < m ? Math.floor(hash(band, tick + 11) * 40 * m) : 0;
        }
        let carry = 0;
        let carryLeft = 0;
        for (let x = 0; x < cols; x++) {
          const sx = x - dx;
          let c = sx >= 0 && sx < cols ? coverage[y * cols + sx] : 0;
          // A smeared band repeats the last lit cell across the row, like a frame whose motion vectors kept going.
          if (smear) {
            if (c > 0.5) {
              carry = c;
              carryLeft = smear;
            } else if (carryLeft > 0) {
              c = carry * (carryLeft / smear);
              carryLeft--;
            }
          }
          if (c <= 0.02) continue;
          // Shade the letter interior so the dither has a gradient to work through: brighter at the top, a slow
          // drift across, and a little flicker.
          const shade = 0.68 + 0.42 * (1 - y / rows) + 0.12 * Math.sin(x * 0.09 + shimmer) - 0.08 * Math.sin(y * 0.6 + shimmer * 3);
          const lum = c * Math.min(1, shade);
          const i = (y * cols + x) * 4;
          if (lum > BAYER[(x & 3) + ((y & 3) << 2)]) {
            px[i] = ink[0];
            px[i + 1] = ink[1];
            px[i + 2] = ink[2];
            px[i + 3] = 255;
          }
          if (m > 0.02 && lum > BAYER[((x + 2) & 3) + (((y + 1) & 3) << 2)] + 0.25) {
            gp[i] = accent[0];
            gp[i + 1] = accent[1];
            gp[i + 2] = accent[2];
            gp[i + 3] = 255;
          }
        }
      }
      octx.putImageData(img, 0, 0);
      gctx.putImageData(gimg, 0, 0);

      const W = canvas.width;
      const H = canvas.height;
      const k = W / cols;
      ctx.imageSmoothingEnabled = false;
      // Phosphor decay: old light fades instead of being wiped.
      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = still ? 1 : 0.42;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
      if (m > 0.02) {
        ctx.globalAlpha = Math.min(0.9, m * 1.3);
        ctx.drawImage(ghost, Math.round(m * 6) * k, 0, W, H);
      }
      ctx.globalAlpha = 1;
      ctx.drawImage(out, 0, 0, W, H);
      return m;
    };

    const loop = (t: number) => {
      raf = 0;
      if (!visible) return;
      const m = draw(t);
      // Keep running while the screen is corrupted, or for a moment after, so the afterglow can fade out.
      if (m > 0.001) settle = 14;
      else settle--;
      lastMosh = m;
      if (settle > 0 || m > 0) raf = requestAnimationFrame(loop);
      else idle();
    };

    // When nothing is moving, a slow flicker every so often is all the screen does.
    let idleTimer = 0;
    const idle = () => {
      window.clearTimeout(idleTimer);
      if (still || !visible) return;
      idleTimer = window.setTimeout(() => {
        if (!raf) raf = requestAnimationFrame(loop);
      }, 140);
    };

    const kick = () => {
      if (still) {
        draw(0);
        return;
      }
      if (visible && !raf) raf = requestAnimationFrame(loop);
    };

    const start = () => {
      readColors();
      layout();
      host.dataset.ready = "";
      kick();
      if (still) draw(0);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) kick();
    });
    const ro = new ResizeObserver(() => {
      layout();
      kick();
      if (still) draw(0);
    });
    const mo = new MutationObserver(() => {
      readColors();
      lastMosh = -1;
      kick();
      if (still) draw(0);
    });

    let cancelled = false;
    document.fonts.ready.then(() => {
      if (cancelled) return;
      start();
      io.observe(host);
      ro.observe(host);
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      window.addEventListener("scroll", kick, { passive: true });
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(idleTimer);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("scroll", kick);
      delete host.dataset.ready;
      void lastMosh;
    };
  }, [text, mode]);

  return (
    <Tag ref={ref} id={id} className={`${s.host} ${className ?? ""}`}>
      <span className={s.text}>{text}</span>
      <canvas ref={canvasRef} className={s.screen} aria-hidden="true" />
    </Tag>
  );
}
