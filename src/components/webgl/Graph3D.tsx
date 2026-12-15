"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { GraphView } from "./GraphScene";
import s from "./Graph.module.css";

const GraphScene = dynamic(() => import("./GraphScene").then((m) => m.GraphScene), { ssr: false });

function webgl() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/*
  The ReviewGraph exhibit. The flat drawing (children) is the figure everyone gets first; once the panel nears the
  screen and WebGL is there, the three.js scene loads in its place. Drag to turn it, or focus it and use the arrow
  keys. "Base graph" shows the permission check that the change stopped calling.
*/
export function Graph3D({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const view = useRef<GraphView>({ yaw: 0.5, pitch: 0.08, base: false, spin: false });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [base, setBase] = useState(false);
  const [version, setVersion] = useState(0);
  const [active, setActive] = useState(true);

  useEffect(() => {
    const el = box.current;
    if (!el || !webgl()) return;
    view.current.spin = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px 600px" },
    );
    io.observe(el);
    // Only draw while the stage is on screen.
    const seen = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    seen.observe(el);
    return () => {
      io.disconnect();
      seen.disconnect();
    };
  }, []);

  const onReady = useCallback(() => setReady(true), []);

  const toggle = () => {
    view.current.base = !view.current.base;
    setBase(view.current.base);
  };

  const turn = (dyaw: number, dpitch: number) => {
    view.current.spin = false;
    view.current.yaw += dyaw;
    view.current.pitch = Math.max(-0.9, Math.min(0.9, view.current.pitch + dpitch));
    setVersion((v) => v + 1);
  };

  return (
    <div className={s.wrap} data-ready={ready ? "1" : ""}>
      <div
        ref={box}
        className={s.stage}
        tabIndex={ready ? 0 : undefined}
        role={ready ? "group" : undefined}
        aria-label={ready ? "ReviewGraph's auth-bypass fixture in 3D. Use the arrow keys to turn it." : undefined}
        data-cursor={ready ? "Drag" : undefined}
        onPointerDown={(e) => {
          if (!ready) return;
          drag.current = { x: e.clientX, y: e.clientY };
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const dx = e.clientX - drag.current.x;
          const dy = e.clientY - drag.current.y;
          drag.current = { x: e.clientX, y: e.clientY };
          turn(dx * 0.008, dy * 0.006);
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onKeyDown={(e) => {
          const step = 0.2;
          const keys: Record<string, [number, number]> = {
            ArrowLeft: [-step, 0],
            ArrowRight: [step, 0],
            ArrowUp: [0, -step],
            ArrowDown: [0, step],
          };
          const k = keys[e.key];
          if (!k) return;
          e.preventDefault();
          turn(k[0], k[1]);
        }}
      >
        <div className={s.flat}>{children}</div>
        {near && <GraphScene view={view} base={base} version={version} active={active} onReady={onReady} />}
      </div>
      {ready && (
        <div className={s.controls}>
          <button type="button" className={s.toggle} aria-pressed={base} onClick={toggle}>
            <span aria-hidden="true" className={s.toggleBox} />
            Base graph
          </button>
          <p className={s.hint}>{base ? "The dashed callee is the permission check the change removed." : "Drag, or use the arrow keys, to turn it."}</p>
        </div>
      )}
    </div>
  );
}
