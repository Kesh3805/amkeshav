import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/chrome/PageHead";
import { OpenOnHash } from "@/components/exhibition/OpenOnHash";
import { stateOf, tallyOf } from "@/components/exhibition/Specimens";
import { VerdictMark } from "@/components/figures/Status";
import { experimentAnchor, getPrograms } from "@/lib/content";
import type { Experiment } from "@/lib/schema";
import s from "./research.module.css";

export const metadata: Metadata = {
  title: "Research",
  description: "FRONTIER and Temporal Compute: every registered experiment, with its verdict — including the ones that failed or never ran.",
};


function Interval({ e }: { e: Experiment }) {
  if (!e.effect) return null;
  const { low, high, estimate, unit, label } = e.effect;
  const lo = Math.min(low, 0);
  const hi = Math.max(high, 0);
  const span = hi - lo || 1;
  const x = (v: number) => `${((v - lo) / span) * 100}%`;
  return (
    <div className={s.interval} aria-label={`${label}: ${estimate} ${unit}, 95% interval ${low} to ${high}`} role="img">
      <div className={s.axis}>
        <span className={s.zero} style={{ left: x(0) }} />
        <span className={s.ci} style={{ left: x(low), width: `calc(${x(high)} - ${x(low)})` }} />
        <span className={s.est} style={{ left: x(estimate) }} />
      </div>
      <span className={s.intervalText}>
        {estimate > 0 ? "+" : ""}
        {estimate} {unit} [{low}, {high}], {label}
      </span>
    </div>
  );
}

export default function ResearchPage() {
  const programs = getPrograms();
  const tally = tallyOf(programs);

  return (
    <>
      <PageHead title="Research" note={`${tally.total} registered experiments in two programs: ${tally.held} held, ${tally.failed} failed, ${tally.open} open`}>
        <p>
          I write down what an experiment is supposed to show before it runs, and the result stays here whichever way
          it goes. Each record opens to its question, setup, baseline, result and limits.
        </p>
        <p>Open means the result was mixed or inconclusive, the run has not been made, or a later experiment replaced it.</p>
      </PageHead>

      <nav className={`wrap ${s.jump}`} aria-label="Programs">
        {programs.map((p) => (
          <a key={p.slug} href={`#${p.slug}`} className={s.jumpLink}>
            <span className={s.jumpName}>{p.title}</span>
            <span className={s.jumpCount}>{p.experiments.length} experiments</span>
          </a>
        ))}
      </nav>
      <OpenOnHash />

      {programs.map((p) => (
        <section key={p.slug} id={p.slug} className={`wrap ${s.program}`} aria-labelledby={`${p.slug}-t`}>
          <header className="section-head">
            <h2 id={`${p.slug}-t`} className="section-title">
              {p.title}
            </h2>
            <p className="label">
              {p.program}, {p.experiments.length} entries
            </p>
          </header>
          <div className={s.programHead}>
            <p className={s.question}>{p.question}</p>
            <div className={s.about}>
              <p className={s.summary}>{p.summary}</p>
              <p className={s.state}>
                <span className="label">State</span> {p.maturity}
              </p>
              <p className={s.links}>
                <a href={p.repository} className="link">
                  Source on GitHub
                </a>
                <Link href={`/work/${p.slug}/`} className="link">
                  Case study
                </Link>
              </p>
            </div>
          </div>

          <ol className={s.ledger}>
            {p.experiments.map((e) => (
              <li key={e.id} id={experimentAnchor(p.slug, e.id)} className={s.exp} data-verdict={e.verdict}>
                <details className={s.record}>
                  <summary className={s.expHead}>
                    <span className={s.expId}>{e.id}</span>
                    <h3 className={s.expTitle}>{e.title}</h3>
                    <span className={s.expState} data-state={stateOf(e.verdict)}>
                      <VerdictMark verdict={e.verdict} />
                    </span>
                    {e.date && <span className={s.date}>{e.date}</span>}
                  </summary>
                  <dl className={s.fields}>
                    <dt>Question</dt>
                    <dd>{e.hypothesis}</dd>
                    <dt>Setup</dt>
                    <dd>{e.setup}</dd>
                    <dt>Against</dt>
                    <dd>{e.baseline}</dd>
                    <dt>Result</dt>
                    <dd className={s.result}>{e.result}</dd>
                    {e.limitations && e.limitations !== "—" && (
                      <>
                        <dt>Limits</dt>
                        <dd>{e.limitations}</dd>
                      </>
                    )}
                  </dl>
                  <Interval e={e} />
                  <span className={s.source}>{e.source}</span>
                </details>
              </li>
            ))}
          </ol>

          <div className={s.after}>
            <div>
              <span className="label">Next</span>
              <ol>
                {p.next.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ol>
            </div>
            <div>
              <span className="label">Reproduce</span>
              <pre className={s.reproduce} tabIndex={0}>{p.reproduce.join("\n")}</pre>
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
