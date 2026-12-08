"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import traceData from "../../../content/research/data/cs-flagship-trace.json";
import s from "./TraceInstrument.module.css";

/*
  Figure 1 as an instrument: eight days of one belief in Cognitive Substrate's flagship demo, replayed from the trace
  the demo writes (content/research/data/cs-flagship-trace.json). Play runs it event by event; the scrubber and the
  event log move through it by hand. The server renders the finished state, so without JavaScript, or with reduced
  motion, the whole story is on the page from the start.
*/

type Revision = { rev: number; from: string; status: string; confidence: number; reason: string; flagged?: string };
type Evidence = { id: string; short: string; summary: string; direction: string; strength: number };

const trace = traceData as typeof traceData & { revisions: Revision[]; evidence: Evidence[] };
const [r1, r2, r3] = trace.revisions;
const belief = trace.beliefs[0];
const dependent = trace.beliefs.find((b) => "requires" in b && b.requires === belief.id);
const support = trace.evidence.filter((e) => e.direction === "supports");
const refute = trace.evidence.find((e) => e.direction === "refutes")!;
const cf = trace.replays.counterfactual;

const MIN = 60_000;
const DAY = 1440 * MIN;
const T0 = Date.UTC(2026, 5, 1);
const SPAN = 8 * DAY;
const STEP = 15 * MIN;
const END = SPAN / STEP;

const at = (iso: string) => (new Date(iso).getTime() - T0) / STEP;
const DECIDED = at(trace.decidedAt);
const REV = trace.revisions.map((r) => at(r.from));

const f2 = (n: number) => n.toFixed(2);
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const pad = (n: number) => String(n).padStart(2, "0");
/** Deterministic UTC formatting, so the server and the browser print the same text. */
function when(step: number) {
  const d = new Date(T0 + step * STEP);
  return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} Jun, ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

const events = [
  {
    step: REV[0],
    title: `Recorded at ${f2(r1.confidence)}`,
    text: `“${belief.label}”, with two pieces of supporting evidence: ${support
      .map((e) => `${e.summary.split(":")[0].toLowerCase()} (${f2(e.strength)})`)
      .join(" and ")}.`,
  },
  {
    step: DECIDED,
    title: `A recall decides ${trace.decision}`,
    text: `Asked “${trace.query}”, the agent reads revision ${r1.rev} and decides to ${trace.decision.toLowerCase()}. The recall is saved as trace ${trace.traceId.slice(0, 8)}.`,
  },
  {
    step: REV[1],
    title: `Refuted by ${refute.short}`,
    text: `The postmortem (${f2(refute.strength)}): ${refute.summary.split(": ")[1]}. Revision ${r2.rev}, ${r2.status}, ${f2(r2.confidence)}.${dependent ? ` Belief ${dependent.id}, which requires it, is flagged.` : ""}`,
  },
  {
    step: REV[2],
    title: `Retracted; the replay decides ${cf.decision}`,
    text: `Revision ${r3.rev}: ${r3.reason}. Replayed as of ${cf.asOf.replace(" UTC", "")}, the saved recall finds the ${cf.added.join(" and ")}, loses the ${cf.removed.join(" and ")} and decides to ${cf.decision.toLowerCase()}.`,
  },
];

function stateAt(step: number) {
  const i = REV.findLastIndex((r) => r <= step);
  return i < 0 ? null : trace.revisions[i];
}

// Plot frame, in viewBox units. x runs edge to edge so the HTML day scale underneath lines up with it.
const W = 1000;
const H = 360;
const x = (step: number) => (step / END) * W;
const y = (c: number) => 330 - c * 290;

export function TraceInstrument() {
  const [step, setStep] = useState(END);
  const [playing, setPlaying] = useState(false);
  const raf = useRef(0);
  const root = useRef<HTMLDivElement>(null);
  const seen = useRef(false);

  const stop = useCallback(() => {
    cancelAnimationFrame(raf.current);
    setPlaying(false);
  }, []);

  /** Plays from the start, moving quickly between events and holding on each one. */
  const play = useCallback(() => {
    cancelAnimationFrame(raf.current);
    const stops = [0, ...events.map((e) => e.step), END];
    const legs = stops.slice(1).map((to, i) => ({ from: stops[i], to, ms: 420 + (to - stops[i]) * 2.2, hold: i < events.length ? 1000 : 0 }));
    let leg = 0;
    let start = performance.now();
    setPlaying(true);
    const tick = (now: number) => {
      const l = legs[leg];
      const p = Math.min(1, (now - start) / l.ms);
      const e = 1 - Math.pow(1 - p, 3);
      setStep(l.from + (l.to - l.from) * e);
      if (now - start >= l.ms + l.hold) {
        leg++;
        start = now;
        if (leg >= legs.length) {
          setStep(END);
          setPlaying(false);
          return;
        }
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, []);

  // With motion allowed, start empty and play once the figure is well into view.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !root.current) return;
    const el = root.current;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !seen.current) {
          seen.current = true;
          play();
          io.disconnect();
        }
      },
      { threshold: 0.45 },
    );
    const r = el.getBoundingClientRect();
    if (r.top > innerHeight * 0.5) setStep(0);
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf.current);
    };
  }, [play]);

  const rev = stateAt(step);
  const current = events.findLastIndex((e) => e.step <= step);
  const retracted = rev?.status === "retracted";
  const valueText = `${when(step)}: ${rev ? `revision ${rev.rev}, ${rev.status}, confidence ${f2(rev.confidence)}` : "not yet recorded"}`;
  const line = `M${x(REV[0])} ${y(r1.confidence)} H${x(REV[1])} V${y(r2.confidence)} H${x(REV[2])}`;

  return (
    <div className={s.instrument} ref={root} data-progress={(step / END).toFixed(4)} data-refuted-at={(REV[1] / END).toFixed(4)}>
      <div className={s.plotCol}>
        <svg className={s.plot} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Confidence in belief ${belief.id} at ${valueText}.`}>
          <defs>
            <clipPath id="trace-clip">
              <rect x={0} y={0} width={Math.max(0, x(step))} height={H} />
            </clipPath>
          </defs>
          {Array.from({ length: 9 }, (_, d) => (
            <line key={d} x1={(d * W) / 8} x2={(d * W) / 8} y1={20} y2={H} className={s.day} />
          ))}
          {[0, 0.5, 1].map((c) => (
            <g key={c}>
              <line x1={0} x2={W} y1={y(c)} y2={y(c)} className={c === 0 ? s.base : s.grid} />
              <text x={6} y={y(c) - 8} className={s.axis}>
                {c === 0 ? "0" : c.toFixed(1)}
              </text>
            </g>
          ))}

          <g className={step >= DECIDED ? s.on : s.off}>
            <line x1={x(DECIDED)} x2={x(DECIDED)} y1={20} y2={H} className={s.recall} />
            <text x={x(DECIDED) - 10} y={36} className={s.tag} textAnchor="end">
              Recall: {trace.decision}
            </text>
          </g>
          <g className={step >= REV[2] ? s.on : s.off}>
            <line x1={x(REV[2])} x2={x(REV[2])} y1={20} y2={H} className={s.replay} />
            <text x={x(REV[2]) - 10} y={36} className={s.tag} textAnchor="end">
              Replay as of Mon: {cf.decision}
            </text>
          </g>

          <path d={line} className={s.ghost} data-field="graph" />
          <path d={line} className={s.line} clipPath="url(#trace-clip)" />

          {support.map((e, i) => (
            <path key={e.id} d={`M${x(REV[0]) + 14 + i * 20} ${y(0) - 22} l7 12 h-14 Z`} className={`${s.supports} ${step >= REV[0] ? s.on : s.off}`} />
          ))}
          <path d={`M${x(REV[1]) + 14} ${y(0) - 10} l7 -12 h-14 Z`} className={`${s.refutes} ${step >= REV[1] ? s.on : s.off}`} />
          <circle cx={x(DECIDED)} cy={y(r1.confidence)} r={6} className={`${s.readDot} ${step >= DECIDED ? s.on : s.off}`} />
          <path
            d={`M${x(REV[2]) - 7} ${y(r3.confidence) - 7} l14 14 M${x(REV[2]) + 7} ${y(r3.confidence) - 7} l-14 14`}
            className={`${s.cross} ${step >= REV[2] ? s.on : s.off}`}
          />

          {step < END - 0.5 && (
            <g>
              <line x1={x(step)} x2={x(step)} y1={20} y2={H} className={s.playhead} />
              {rev && <circle cx={x(step)} cy={y(rev.confidence)} r={5} className={s.head} />}
            </g>
          )}
        </svg>
        <ol className={s.days} aria-hidden="true">
          {Array.from({ length: 8 }, (_, d) => (
            <li key={d}>{when(d * 96).split(",")[0]}</li>
          ))}
        </ol>
        <div className={s.controls}>
          <button type="button" className={s.play} onClick={() => (playing ? stop() : play())}>
            {playing ? "Pause" : step >= END ? "Replay the trace" : "Play"}
          </button>
          <input
            type="range"
            className={s.scrub}
            min={0}
            max={END}
            step={1}
            value={Math.round(step)}
            aria-label="Time in the trace"
            aria-valuetext={valueText}
            onChange={(e) => {
              stop();
              setStep(Number(e.target.value));
            }}
          />
        </div>
      </div>

      <div className={s.readout}>
        <p className={s.clock}>{when(step)}</p>
        <p className={s.value} data-retracted={retracted || undefined} aria-live="off">
          {rev ? f2(rev.confidence) : "—"}
        </p>
        <p className={s.status}>
          {rev ? (
            <>
              Revision {rev.rev}, <span data-status={rev.status}>{rev.status}</span>
            </>
          ) : (
            "Not yet recorded"
          )}
        </p>
        <p className={s.belief}>
          Confidence that {belief.label.charAt(0).toLowerCase() + belief.label.slice(1)}.
        </p>
        <ol className={s.log}>
          {events.map((e, i) => (
            <li key={e.title} data-state={i === current ? "now" : i < current ? "past" : "next"}>
              <button
                type="button"
                className={s.event}
                onClick={() => {
                  stop();
                  setStep(e.step);
                }}
              >
                <span className={s.eventWhen}>{when(e.step)}</span>
                <span className={s.eventTitle}>{e.title}</span>
              </button>
              <p className={s.eventText}>{e.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
