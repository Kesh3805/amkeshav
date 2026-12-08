import Link from "next/link";
import traceData from "../../../content/research/data/cs-flagship-trace.json";
import { TraceInstrument } from "./TraceInstrument";
import s from "./BeliefFigure.module.css";

/*
  Figure 1: the instrument, then the saved recall replayed two ways, then the caption with the source.
  Every value is read from content/research/data/cs-flagship-trace.json.
*/

type Memory = { label: string; score: number; selected: boolean };

const trace = traceData;
const f2 = (n: number) => n.toFixed(2);
const f3 = (n: number) => n.toFixed(3);

export function BeliefFigure() {
  const [r1, , r3] = trace.revisions;
  const belief = trace.beliefs[0];
  const { exact, counterfactual: cf } = trace.replays;
  const original: Memory[] = trace.memories;
  const rows = cf.memories.map((m) => ({
    label: m.label,
    then: original.find((o) => o.label === m.label),
    now: m as Memory,
  }));
  const score = (m?: Memory) =>
    !m ? (
      <span className={s.dim}>not yet recorded</span>
    ) : m.selected ? (
      <b>{f3(m.score)}</b>
    ) : (
      <span className={s.dim}>{f3(m.score)}, left out</span>
    );

  return (
    <figure className={s.figure} aria-labelledby="fig1-title">
      <header className={s.head}>
        <p className={s.no}>Figure 1</p>
        <h2 id="fig1-title" className={s.title}>
          One belief, recorded, refuted and replayed.
        </h2>
        <p className={s.dek}>
          Eight days in{" "}
          <Link href="/work/cognitive-substrate/" className="link">
            Cognitive Substrate
          </Link>
          , the memory store I build for AI agents. Play it, drag through it, or
          pick an event.
        </p>
      </header>

      <TraceInstrument />

      <div className={s.lower}>
        <details className={s.more}>
          <summary>The saved recall, replayed two ways</summary>
          <table className={s.table}>
            <caption className="sr-only">
              The saved recall, replayed two ways
            </caption>
            <thead>
              <tr>
                <th scope="col">Memory, with its score</th>
                <th scope="col">Replayed exactly</th>
                <th scope="col">
                  Replayed as of {cf.asOf.replace(" UTC", "")}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label}>
                  <th scope="row">
                    {r.label[0].toUpperCase() + r.label.slice(1)}
                  </th>
                  <td>{score(r.then)}</td>
                  <td>{score(r.now)}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">Belief {belief.id}</th>
                <td>
                  revision {r1.rev}, {f2(r1.confidence)}
                </td>
                <td>
                  revision {r3.rev}, {r3.status}
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Decision</th>
                <td>
                  <b className={s.decision}>{exact.decision}</b>{" "}
                  <span className={s.dim}>identical</span>
                </td>
                <td>
                  <b className={s.decision}>{cf.decision}</b>{" "}
                  <span className={s.dim}>diverged</span>
                </td>
              </tr>
            </tfoot>
          </table>
        </details>

        <figcaption id="fig1-caption" className={s.caption}>
          Every recall in Cognitive Substrate saves a trace, and a trace can be
          replayed: exactly, to prove what the agent saw, or as of another time,
          to ask what it would have done if it had known better. Seeded demo
          data, not a production workload. Trace {trace.traceId.slice(0, 8)},
          from <code>{trace.source.command}</code> at commit{" "}
          {trace.source.commit}.
        </figcaption>
      </div>
    </figure>
  );
}
