"use client";

import { useEffect, useRef } from "react";
import { motionOK } from "./useMotionOK";

/*
  Text that briefly scrambles and resolves back to itself, using anime.js scrambleText: on hover of its row
  (the nearest [data-scramble-host]), or once on arrival. The real text is what is in the markup and what
  screen readers get; the scrambled frames are hidden from them.
*/
export function Scramble({
  children,
  on = "hover",
  chars = "A-Z0-9",
  className,
  duration = 700,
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
    let busy = false;
    const run = () => {
      if (busy) return;
      busy = true;
      import("animejs").then(({ animate, scrambleText }) => {
        animate(el, {
          innerHTML: scrambleText({ chars, cursor: false, perturbation: 0.3 }),
          duration,
          onComplete: () => {
            el.textContent = children;
            busy = false;
          },
        });
      });
    };
    if (on === "view") {
      const io = new IntersectionObserver((e) => {
        if (e.some((x) => x.isIntersecting)) {
          io.disconnect();
          run();
        }
      });
      io.observe(el);
      return () => io.disconnect();
    }
    const host = (el.closest("[data-scramble-host]") as HTMLElement | null) ?? el;
    host.addEventListener("pointerenter", run);
    host.addEventListener("focusin", run);
    return () => {
      host.removeEventListener("pointerenter", run);
      host.removeEventListener("focusin", run);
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
