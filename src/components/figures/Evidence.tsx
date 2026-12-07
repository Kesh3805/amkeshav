import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import s from "./figures.module.css";

/*
  The site's before-and-after figures. Every number is one a case study, write-up or experiment record
  publishes; each figure says which kind it is (measured, modelled, fitted, fixture). Bars carry
  data-extend and labels data-settle so a figure can unfold (Unfold.tsx); the values are plain text throughout.
*/

const w = (pct: number) => ({ "--w": `${pct}%` }) as CSSProperties;
const step = (i: number) => ({ "--i": i }) as CSSProperties;

function Bar({ pct, kind, i }: { pct: number; kind: "ink" | "accent" | "modelled"; i: number }) {
  return (
    <span className={s.track}>
      <span className={s.bar} data-kind={kind} data-extend style={{ ...w(pct), ...step(i) }} />
    </span>
  );
}

function Axis({ ticks, unit }: { ticks: number[]; unit: string }) {
  const max = ticks[ticks.length - 1];
  return (
    <div className={s.axis} aria-hidden="true">
      <span />
      <span className={s.axisScale}>
        {ticks.map((t) => (
          <span key={t} className={s.tick} style={{ left: `${(t / max) * 100}%` }}>
            {t.toLocaleString("en")}
            {t === max ? ` ${unit}` : ""}
          </span>
        ))}
      </span>
      <span />
    </div>
  );
}

function FigureFrame({
  no,
  kind,
  title,
  basis,
  label,
  children,
  note,
  link,
}: {
  no: string;
  kind: string;
  title: string;
  basis: string;
  label: string;
  children: ReactNode;
  note: ReactNode;
  link: { href: string; text: string };
}) {
  return (
    <figure className={s.evidence} data-unfold>
      <figcaption className={s.evHead}>
        <span className={s.evNo}>
          {no} · {kind}
        </span>
        <span className={s.evTitle}>{title}</span>
      </figcaption>
      <div className={s.chart} role="img" aria-label={label}>
        {children}
      </div>
      <p className={s.evNote}>
        <span className={s.basis}>{basis}</span> {note}
      </p>
      <Link href={link.href} className={s.evLink}>
        {link.text} <span className={s.arrow} aria-hidden>→</span>
      </Link>
    </figure>
  );
}

/** GST: the returns-status read, before and after, on one linear millisecond scale. */
export function GstReadFigure({ no = "Fig. 1" }: { no?: string }) {
  return (
    <FigureFrame
      no={no}
      kind="Production"
      title="GST return-status reads at peak load"
      basis="Measured in production."
      label="Bar chart on one millisecond scale. Before: more than 3,000 milliseconds. After: under 15 milliseconds, a sliver at the start of the scale."
      note="The dashboard had derived each status from the GSTR-1 and GSTR-3B sources on every read. Now the writers keep one row per client and period fresh."
      link={{ href: "/writing/gst-returns-read-model/", text: "How the read model works" }}
    >
      <div className={s.row}>
        <span className={s.key}>Before</span>
        <Bar pct={100} kind="ink" i={0} />
        <span className={s.val} data-settle style={step(1)}>
          3,000+ ms
        </span>
      </div>
      <div className={s.row}>
        <span className={s.key}>After</span>
        <Bar pct={0.5} kind="accent" i={1} />
        <span className={`${s.val} ${s.valAccent}`} data-settle style={step(2)}>
          &lt;15 ms
        </span>
      </div>
      <Axis ticks={[0, 1000, 2000, 3000]} unit="ms" />
    </FigureFrame>
  );
}

/** FRONTIER exp-009: the saving the cost model promised against the one the clock measured. */
export function Exp009Figure({ no = "Fig. 2", modelled, measured, ci }: { no?: string; modelled: number; measured: number; ci: [number, number] }) {
  const p = (v: number) => (v * 100).toFixed(1);
  return (
    <FigureFrame
      no={no}
      kind="Research · FRONTIER exp-009"
      title="Wall time saved by stopping verification at the first failure"
      basis="Modelled vs. measured."
      label={`Bar chart, 0 to 100 percent. Modelled saving: ${p(modelled)} percent, drawn hatched. Measured saving: ${p(measured)} percent, 95% interval ${p(ci[0])} to ${p(ci[1])} percent.`}
      note={
        <>
          The cost model charged per case run, so stopping early looked almost free. Timed on 1,257 candidates, about
          92% of each verification is fixed start-up that stopping early can&apos;t skip.
        </>
      }
      link={{ href: "/research/#frontier-exp-009", text: "Read the exp-009 record" }}
    >
      <div className={s.row}>
        <span className={s.key}>
          Modelled
          <span className={s.keySub}>cost model</span>
        </span>
        <Bar pct={modelled * 100} kind="modelled" i={0} />
        <span className={s.val} data-settle style={step(1)}>
          {p(modelled)}%
        </span>
      </div>
      <div className={s.row}>
        <span className={s.key}>
          Measured
          <span className={s.keySub}>wall clock</span>
        </span>
        <span className={s.track}>
          <span className={s.bar} data-kind="accent" data-extend style={{ ...w(measured * 100), ...step(1) }} />
          <span className={s.whisker} style={{ left: `${ci[0] * 100}%`, width: `${(ci[1] - ci[0]) * 100}%` }} />
        </span>
        <span className={`${s.val} ${s.valAccent}`} data-settle style={step(2)}>
          {p(measured)}%
          <span className={s.ci}>
            [{p(ci[0])}–{p(ci[1])}]
          </span>
        </span>
      </div>
      <Axis ticks={[0, 25, 50, 75, 100]} unit="%" />
    </FigureFrame>
  );
}

/** GST: the read path before and after, drawn from the write-up (names are the post's, simplified). */
export function ReadPathDiagram() {
  return (
    <figure className={s.diagram} data-unfold>
      <div className={s.paths}>
        <section className={s.path} aria-label="Before">
          <p className={s.pathTitle}>
            <span className={s.evNo}>Before</span> Derive on every read
          </p>
          <ol className={s.flow}>
            <li className={s.node} data-settle style={step(0)}>
              Dashboard read
              <span className={s.nodeSub}>every client GSTIN × period on screen</span>
            </li>
            <li className={s.fork} data-settle style={step(1)}>
              <span className={s.node}>Ask GSTR-1 sources</span>
              <span className={s.node}>Ask GSTR-3B sources</span>
            </li>
            <li className={s.node} data-settle style={step(2)}>
              Derive each status
            </li>
          </ol>
          <p className={s.outcome}>
            <span className={s.outcomeValue}>3,000+ ms</span> at peak, growing with filing-deadline load
          </p>
        </section>

        <section className={`${s.path} ${s.pathAfter}`} aria-label="After">
          <p className={s.pathTitle}>
            <span className={s.evNo}>After</span> Writers keep a projection fresh
          </p>
          <ol className={`${s.flow} ${s.flowWrite}`}>
            <li className={s.node} data-settle style={step(0)}>
              GSTR-1 / GSTR-3B writers
            </li>
            <li className={`${s.node} ${s.event}`} data-settle style={step(1)}>
              <code>source-changed(account, GSTIN, period)</code>
              <span className={s.nodeSub}>carries a key, never a delta</span>
            </li>
            <li className={s.node} data-settle style={step(2)}>
              Recompute from sources, upsert one row
            </li>
          </ol>
          <ol className={`${s.flow} ${s.flowRead}`}>
            <li className={s.node} data-settle style={step(3)}>
              Dashboard read
            </li>
            <li className={`${s.node} ${s.nodeAccent}`} data-settle style={step(4)}>
              One indexed <code>SELECT</code> by key
            </li>
          </ol>
          <p className={s.outcome}>
            <span className={`${s.outcomeValue} ${s.valAccent}`}>&lt;15 ms</span> at peak
          </p>
        </section>
      </div>
      <figcaption className={s.diagramCap}>
        Read path, simplified from the write-up; names are the post&apos;s, not the employer&apos;s. Overlapping
        handlers for one key can still write out of order, and the post says how to close that.
      </figcaption>
    </figure>
  );
}

/** Cognitive Substrate: one belief revised, and the recall trace replayed two ways. From the repo's fixture. */
export function BeliefTrace() {
  return (
    <figure className={s.trace} data-unfold>
      <p className={s.proposition}>
        <span className={s.evNo}>Belief</span> &ldquo;Friday afternoon deploys of payments-service are safe&rdquo;
      </p>
      <div className={s.lanes}>
        <ol className={s.lane} aria-label="Belief revisions">
          <li className={s.event2} data-settle style={step(0)}>
            <span className={s.when}>Mon 1 Jun 09:00</span>
            <span className={s.what}>
              <b>rev 1</b> active · confidence 0.85
            </span>
            <span className={s.why}>recorded with two pieces of supporting evidence</span>
          </li>
          <li className={s.event2} data-settle style={step(1)}>
            <span className={s.when}>Fri 5 Jun 16:30</span>
            <span className={s.what}>
              <b>rev 2</b> disputed · confidence 0.20
            </span>
            <span className={s.why}>INC-0420 postmortem refutes it; a dependent belief is flagged</span>
          </li>
          <li className={s.event2} data-settle style={step(2)}>
            <span className={s.when}>Mon 8 Jun 09:00</span>
            <span className={s.what}>
              <b>rev 3</b> retracted
            </span>
            <span className={s.why}>a change freeze is recorded</span>
          </li>
        </ol>
        <ol className={s.lane} aria-label="Recall trace and replays">
          <li className={s.event2} data-settle style={step(1)}>
            <span className={s.when}>Fri 5 Jun 14:00 · recall</span>
            <span className={s.what}>
              Decision <b className={s.decision}>Deploy</b>
            </span>
            <span className={s.why}>belief rev 1 is active with confidence 0.85; trace saved</span>
          </li>
          <li className={s.event2} data-settle style={step(2)}>
            <span className={s.when}>Replay · exact</span>
            <span className={s.what}>
              <b className={s.decision}>Deploy</b> · <code>identical: true</code>
            </span>
            <span className={s.why}>same memories, same beliefs, same answer</span>
          </li>
          <li className={`${s.event2} ${s.eventAccent}`} data-settle style={step(3)}>
            <span className={s.when}>Replay · as of Mon 8 Jun</span>
            <span className={s.what}>
              <b className={s.decision}>Hold</b> · <code>diverged</code>
            </span>
            <span className={s.why}>a change freeze was recalled; the retracted belief no longer counts</span>
          </li>
        </ol>
      </div>
      <figcaption className={s.diagramCap}>
        Fixture: <code>crates/cs-inspect/examples/flagship.rs</code>, on a simulated clock. Each line is asserted when
        it runs, so the example fails if the behaviour changes.
      </figcaption>
    </figure>
  );
}
