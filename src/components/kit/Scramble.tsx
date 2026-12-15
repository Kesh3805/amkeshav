"use client";

import { useEffect, useRef } from "react";
import { motionOK } from "./useMotionOK";

const SETS: Record<string, string> = {
  "A-Z0-9": "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
  "0-9": "0123456789",
};

/*
  Text that decodes into itself, left to right, in about half a second: letters already settled stay put and only
  the ones still to come flicker, so the word is legible almost at once and never sits scrambled. It plays on hover
  of its row (the nearest [data-scramble-host]) or once, when the text is well into view. The real text is in the
  markup and is what screen readers get; the flickering frames are hidden from them.
*/
export function Scramble({
  children,
  on = "hover",
  chars = "A-Z0-9",
  className,
  duration = 520,
}: {
  children: string;
  on?: "hover" | "view";
  chars?: string;
  className?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !motionOK()) return;
    const pool = SETS[chars] ?? chars;
    const text = children;
    let raf = 0;
    let t0 = 0;
    const pick = () => pool[Math.floor(Math.random() * pool.length)];
    const frame = (now: number) => {
      if (!t0) t0 = now;
      const p = Math.min(1, (now - t0) / duration);
      // Ease out, so most of the word settles in the first half.
      const settled = Math.floor((1 - Math.pow(1 - p, 2)) * text.length);
      let out = text.slice(0, settled);
      for (let i = settled; i < text.length; i++) out += text[i] === " " ? " " : pick();
      el.textContent = p < 1 ? out : text;
      raf = p < 1 ? requestAnimationFrame(frame) : 0;
    };
    const run = () => {
      if (raf) return;
      t0 = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      el.textContent = text;
    };

    if (on === "view") {
      const io = new IntersectionObserver(
        (e) => {
          if (e.some((x) => x.isIntersecting)) {
            io.disconnect();
            run();
          }
        },
        { rootMargin: "0px 0px -15% 0px" },
      );
      io.observe(el);
      return () => {
        io.disconnect();
        stop();
      };
    }
    const host = (el.closest("[data-scramble-host]") as HTMLElement | null) ?? el;
    host.addEventListener("pointerenter", run);
    host.addEventListener("focusin", run);
    return () => {
      host.removeEventListener("pointerenter", run);
      host.removeEventListener("focusin", run);
      stop();
    };
  }, [children, on, chars, duration]);

  return (
    <span className={className}>
      <span className="sr-only">{children}</span>
      <span ref={ref} aria-hidden="true">
        {children}
      </span>
    </span>
  );
}
