import Link from "next/link";
import { AnimatedNumber } from "@/components/kit/AnimatedNumber";
import { Draw } from "@/components/kit/Draw";
import { Scramble } from "@/components/kit/Scramble";
import { fixtureEdges, fixtureNodes } from "@/lib/fixture";
import s from "./Figures.module.css";

/*
  The live figures inside the homepage's cards. Each one draws a real number from the work, never an illustration:
  the drawing is in the markup, finished, and the kit's Draw plots it with anime.js as it arrives. Bars and rings
  are after Bklit UI's charts (MIT), drawn here in plain SVG and CSS so they cost no chart library.
*/

/** GST: one returns-status read at peak load, 200 slices of 15 ms before, one after. The same 200-slot scale
    is drawn twice, so the after row's one hot mark stands against 199 empty places. */
export function GstFigure() {
  const rows = Array.from({ length: 4 });
  const slots = Array.from({ length: 50 });
  return (
    <Draw className={s.gst} label="Before: more than 200 slices of 15 milliseconds, over 3,000 ms. After: less than one slice, under 15 ms.">
      <div className={s.gstRow}>
        <p className={s.gstHead}>
          <span className={s.gstWhen}>Before</span>
          <span className={s.gstNum}>3,000 ms+</span>
        </p>
        <div className={s.tickBlock}>
          {rows.map((_, r) => (
            <div key={r} className={s.ticks} data-grow="x">
              {slots.map((_, i) => (
                <span key={i} />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className={s.gstRow}>
        <p className={s.gstHead}>
          <span className={s.gstWhen}>After</span>
          <span className={`${s.gstNum} ${s.gstHot}`}>&lt;15 ms</span>
        </p>
        <div className={s.tickBlock}>
          {rows.map((_, r) => (
            <div key={r} className={`${s.ticks} ${s.empty}`}>
              {slots.map((_, i) => (r === 0 && i === 0 ? <span key={i} data-pop className={s.hotTick} /> : <span key={i} />))}
            </div>
          ))}
        </div>
        <p className={s.gstScale}>One mark is 15 ms</p>
      </div>
    </Draw>
  );
}

/** Temporal Compute: 200 scenarios against EDF as a ring, 15 won, 15 tied, 170 lost. */
export function TemporalFigure() {
  const R = 54;
  const parts = [
    { n: 15, cls: s.arcWin, label: "won" },
    { n: 15, cls: s.arcTie, label: "tied" },
    { n: 170, cls: s.arcLoss, label: "lost" },
  ];
  let at = 0;
  return (
    <div className={s.ring}>
      <Draw className={s.ringFig} label="Of 200 scenarios, 15 won, 15 tied and 170 lost against EDF.">
        <svg viewBox="0 0 140 140" className={s.ringSvg}>
          <circle cx="70" cy="70" r={R} className={s.arcTrack} />
          {parts.map((p) => {
            // Each share is its own arc of the circle, so drawing it along its length stays inside its share.
            const gap = 0.035;
            const a0 = (at / 200) * 2 * Math.PI + gap / 2;
            const a1 = ((at + p.n) / 200) * 2 * Math.PI - gap / 2;
            at += p.n;
            const pt = (a: number) => `${(70 + R * Math.sin(a)).toFixed(2)} ${(70 - R * Math.cos(a)).toFixed(2)}`;
            const large = a1 - a0 > Math.PI ? 1 : 0;
            return <path key={p.label} data-draw d={`M ${pt(a0)} A ${R} ${R} 0 ${large} 1 ${pt(a1)}`} className={p.cls} />;
          })}
        </svg>
        <p className={s.ringCentre}>
          <AnimatedNumber value={170} className={s.ringNum} />
          <span>of 200 lost</span>
        </p>
      </Draw>
      <ul className={s.legend}>
        <li data-k="win">15 won</li>
        <li data-k="tie">15 tied</li>
        <li data-k="loss">170 lost</li>
      </ul>
    </div>
  );
}

/** Two bars, one value each, the second against the first. Used for FRONTIER exp-009 and Ferite's die. */
export function Bars({ rows, unit = "%", max = 100 }: { rows: { label: string; value: number; decimals?: number; prefix?: string; hot?: boolean }[]; unit?: string; max?: number }) {
  return (
    <Draw className={s.bars}>
      {rows.map((r) => (
        <div key={r.label} className={s.bar}>
          <p className={s.barHead}>
            <span>{r.label}</span>
            <AnimatedNumber value={r.value} decimals={r.decimals ?? 0} prefix={r.prefix} suffix={unit} className={s.barNum} />
          </p>
          <span className={s.barTrack}>
            <span
              data-grow="x"
              className={r.hot ? `${s.barFill} ${s.barHot}` : s.barFill}
              style={{ width: `${Math.max(0.8, (r.value / max) * 100)}%` }}
            />
          </span>
        </div>
      ))}
    </Draw>
  );
}

/** ReviewGraph's auth-bypass fixture, seen from the front: what the changed method reaches, and what it must not. */
export function GraphFigure() {
  const at = (id: string) => {
    const n = fixtureNodes.find((x) => x.id === id)!;
    return [200 + n.pos[0] * 46, 130 - n.pos[1] * 36] as const;
  };
  return (
    <Draw
      className={s.graph}
      label="The changed method AuthService.authorize at the centre, its callers up to an unguarded route, an overridden interface method, a covering test, the removed permission check, and two decoys that must not be flagged."
    >
      <svg viewBox="0 0 400 260" className={s.graphSvg}>
        {fixtureEdges.map(([a, b]) => {
          const [x1, y1] = at(a);
          const [x2, y2] = at(b);
          return (
            <line
              key={a + b}
              data-draw
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              className={b === "rm" ? s.edgeRemoved : s.edge}
            />
          );
        })}
        {fixtureNodes.map((n) => {
          const [x, y] = at(n.id);
          const r = n.role === "seed" ? 11 : n.role === "impacted" ? 7 : 5.5;
          return (
            <g key={n.id} data-pop className={s[`node_${n.role}`]} style={{ transformOrigin: `${x}px ${y}px` }}>
              {n.role === "seed" && <circle cx={x} cy={y} r={20} className={s.halo} />}
              <circle cx={x} cy={y} r={r} />
              <text x={x} y={y + r + 14} textAnchor="middle">
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>
    </Draw>
  );
}

/** Every registered experiment as a cell, by state. Each opens its record on the research log. */
export function ExperimentGrid({ items }: { items: { href: string; n: string; id: string; title: string; program: string; state: "held" | "failed" | "open" }[] }) {
  return (
    <Draw className={s.cells}>
      <ol className={s.cellList} aria-label="Every registered experiment">
        {items.map((e) => (
          <li key={e.href}>
            <Link href={e.href} className={s.cell} data-state={e.state} data-pop title={`${e.program} ${e.id}: ${e.title} (${e.state})`} data-scramble-host>
              <span aria-hidden="true">
                <Scramble chars="0-9">{e.n}</Scramble>
              </span>
              <span className="sr-only">
                {e.program} {e.id}: {e.title}, {e.state}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </Draw>
  );
}
