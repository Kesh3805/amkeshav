"use client";

import { useRef, type CSSProperties } from "react";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import s from "./GstRuler.module.css";

/*
  The exhibition's signature object: the GST returns status query, built down as you scroll. The page pins a ruler
  of 300 ticks, ten milliseconds each, and walks it through the three states the case study describes: the read
  that derived status on every request (3,000 ms+ at peak), the inverted write path, and the one indexed select
  (under 15 ms). The numeral counts down and narrows on Archivo's width axis as the latency falls; the ticks pull
  back to a single green slab.

  Without JavaScript, or with reduced motion, it is a plain figure in its finished state: the full ruler as a
  ghost, the slab, both values in words and the three steps as an ordered list.
*/

const BEFORE = 3000;
const AFTER = 15;
const TICKS = 300;
const scale = [0, 500, 1000, 1500, 2000, 2500, 3000];

const steps = [
  {
    title: "Before",
    text: "Return status isn't stored anywhere. The read derived it from GSTR-1 and GSTR-3B on every request: 3,000 ms+ at peak, exactly when filing deadlines fill the dashboard.",
  },
  {
    title: "The change",
    text: "Writers emit a source-changed event naming the account, GSTIN and period; a projection updater upserts one row. A TTL cache and a materialised view were rejected: both go stale right after a filing.",
  },
  {
    title: "After",
    text: "The read is one indexed SELECT on that row: under 15 ms at peak.",
  },
];

/** Where each step starts in the scene's scroll progress; the count falls across the middle step. */
const at = { change: 0.22, after: 0.78 };

const fmt = (v: number) => Math.round(v).toLocaleString("en-US");

export function GstRuler() {
  const scene = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = scene.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const count = el.querySelector<HTMLElement>("[data-count]")!;
        const prefix = el.querySelector<HTMLElement>("[data-prefix]")!;
        const ticks = el.querySelector<SVGGElement>("[data-ticks]")!;
        const slab = el.querySelector<HTMLElement>("[data-slab]")!;
        const rail = el.querySelector<HTMLElement>("[data-rail]")!;
        const items = Array.from(el.querySelectorAll<HTMLElement>("[data-step]"));
        el.dataset.live = "";

        let last = -1;
        const render = (p: number) => {
          // The count falls on a log scale across the middle step, so each scroll step takes off the same share.
          const t = gsap.utils.clamp(0, 1, (p - at.change) / (at.after - at.change));
          const eased = gsap.parseEase("power1.inOut")(t);
          const v = BEFORE * Math.pow(AFTER / BEFORE, eased);
          const done = p >= at.after;
          count.textContent = done ? "15" : t === 0 ? `${fmt(v)}+` : fmt(v);
          if (done) el.dataset.done = "";
          else delete el.dataset.done;
          prefix.textContent = done ? "<" : "";
          // Wide at 3,000, condensed at 15: the numeral narrows as the read gets faster.
          const w = 62 + 63 * (Math.log(v / AFTER) / Math.log(BEFORE / AFTER));
          count.parentElement!.style.setProperty("--w", w.toFixed(1));
          ticks.style.transform = `scaleX(${Math.max(v / BEFORE, 0.004)})`;
          if (done) slab.dataset.lit = "";
          else delete slab.dataset.lit;
          rail.style.transform = `scaleX(${p})`;
          const step = p < at.change ? 0 : p < at.after ? 1 : 2;
          if (step !== last) {
            items.forEach((li, i) => (i === step ? li.setAttribute("data-active", "") : li.removeAttribute("data-active")));
            last = step;
          }
        };

        render(0);
        const st = ScrollTrigger.create({
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.5,
          onUpdate: (self) => render(self.progress),
        });
        // A scrubbed trigger reports progress only once it moves; set the state for where the page already is.
        render(st.progress);

        return () => {
          delete el.dataset.live;
          delete el.dataset.done;
          items.forEach((li) => li.removeAttribute("data-active"));
          count.textContent = "15";
          prefix.textContent = "<";
          count.parentElement!.style.removeProperty("--w");
          ticks.style.transform = "";
          rail.style.transform = "";
          slab.dataset.lit = "";
        };
      });
      return () => mm.revert();
    },
    { scope: scene },
  );

  return (
    <div ref={scene} className={s.scene} data-ruler>
      <div className={s.stage}>
        <p className={s.kicker}>
          <span className={s.no}>No. 1.1</span>
          GST platform: the returns status query, at peak load
        </p>

        <p className="sr-only">
          The returns status query took over 3,000 milliseconds at peak load. After the change it takes under 15
          milliseconds.
        </p>

        <div className={s.readout} aria-hidden="true">
          <span className={s.value}>
            <span data-prefix>&lt;</span>
            <span data-count>15</span>
          </span>
          <span className={s.unit}>ms</span>
          <span className={s.was}>from 3,000 ms+</span>
        </div>

        <div className={s.ruler} aria-hidden="true">
          <svg className={s.ticks} viewBox={`0 0 ${TICKS} 60`} preserveAspectRatio="none">
            <g className={s.ghost}>
              {Array.from({ length: TICKS + 1 }, (_, i) => (
                <line key={i} x1={i} x2={i} y1={i % 50 === 0 ? 0 : i % 10 === 0 ? 18 : 34} y2={60} vectorEffect="non-scaling-stroke" />
              ))}
            </g>
            <g className={s.live} data-ticks>
              {Array.from({ length: TICKS + 1 }, (_, i) => (
                <line
                  key={i}
                  x1={i}
                  x2={i}
                  y1={i % 50 === 0 ? 0 : i % 10 === 0 ? 18 : 34}
                  y2={60}
                  vectorEffect="non-scaling-stroke"
                  data-major={i % 10 === 0 || undefined}
                />
              ))}
            </g>
          </svg>
          <span className={s.slab} data-slab data-lit="" />
          <span className={s.scale}>
            {scale.map((ms) => (
              <span key={ms} style={{ left: `${(ms / BEFORE) * 100}%` }}>
                {ms === BEFORE ? "3,000 ms" : fmt(ms)}
              </span>
            ))}
          </span>
        </div>

        <div className={s.railTrack} aria-hidden="true">
          <span className={s.rail} data-rail />
        </div>
        <ol className={s.steps}>
          {steps.map((step, i) => (
            <li key={step.title} className={s.step} data-step style={{ "--n": i + 1 } as CSSProperties}>
              <span className={s.stepTitle}>
                <span className={s.stepNo}>{i + 1}</span>
                {step.title}
              </span>
              <p className={s.stepText}>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
