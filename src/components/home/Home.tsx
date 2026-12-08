import Link from "next/link";
import { Glyph, verdictWord } from "@/components/figures/Status";
import { experimentAnchor, getPrograms, getWork, getWriting } from "@/lib/content";
import type { Verdict } from "@/lib/schema";
import { site } from "@/lib/site";
import { BeliefFigure } from "./BeliefFigure";
import { DitherType } from "./DitherType";
import { EssayIndex, subClass, WorkIndex } from "./Index";
import s from "./Home.module.css";

/*
  The homepage: the name at full width, drawn as a phosphor screen that breaks up as you scroll away from it, then
  Figure 1 (a working replay of a real Cognitive Substrate trace), the work as a large index, every registered
  experiment as a verdict grid, and the writing by title. The big type is the one effect; everything else is quiet.
*/

const shape: Record<Verdict, "pos" | "neg" | "half" | "open" | "struck"> = {
  pass: "pos",
  supported: "pos",
  fail: "neg",
  refuted: "neg",
  mixed: "half",
  inconclusive: "half",
  "not-run": "open",
  superseded: "struck",
};

export function Home() {
  const work = getWork();
  const own = work.filter((w) => w.kind !== "professional");
  const atWork = work.filter((w) => w.kind === "professional");
  const essays = getWriting();
  const programs = getPrograms();
  const all = programs.flatMap((p) => p.experiments);
  const count = (...v: Verdict[]) => all.filter((e) => v.includes(e.verdict)).length;

  return (
    <>
      <section className={`wrap ${s.hero}`} aria-labelledby="home-title">
        <h1 id="home-title" className={s.name} data-field="name">
          Keshav
        </h1>

        <div className={s.foot}>
          <p className={s.statement}>
            I&apos;m a backend engineer at C1X. On my own time I build research systems in Rust, and I keep the
            experiments that failed on the page.
          </p>
          <div className={s.actions}>
            <a href="#figure-1" className={s.cta}>
              Watch a belief change
            </a>
            <p className={s.contact}>
              <a href={`mailto:${site.email}`} className="link">
                Email
              </a>
              <a href={site.github} className="link">
                GitHub
              </a>
              <a href={site.linkedin} className="link">
                LinkedIn
              </a>
            </p>
          </div>
        </div>
      </section>

      <section id="figure-1" className={s.band} aria-label="Figure 1">
        <div className="wrap">
          <BeliefFigure />
        </div>
      </section>

      <section id="work" className={`wrap ${s.section}`} aria-labelledby="work-title">
        <header className={s.sectionHead}>
          <DitherType id="work-title" className={s.heading} text="Work" />
          <p className={s.sectionNote}>
            {own.length} projects of my own and in open source, {atWork.length} in production at C1X. Each opens to what
            I did, and what I didn&apos;t.
          </p>
        </header>
        <WorkIndex rows={own} label="My own work and open source" />
        <h3 className={subClass}>At C1X</h3>
        <WorkIndex rows={atWork} label="At C1X" />
      </section>

      <section id="research" className={`wrap ${s.section}`} aria-labelledby="research-title">
        <header className={s.sectionHead}>
          <DitherType id="research-title" className={s.heading} text="Research" />
          <p className={s.sectionNote}>
            I write down what an experiment should show before it runs. Its result stays on the{" "}
            <Link href="/research/" className="link">
              research page
            </Link>{" "}
            whichever way it goes.
          </p>
        </header>
        <p className={s.tally}>
          {all.length} experiments registered. <span>{count("refuted", "fail")} failed or were refuted.</span>{" "}
          {count("supported", "pass")} held.
        </p>
        <div className={s.wall} data-field="wall" aria-hidden="true">
          {all.map((e) => (
            <span key={e.id} data-v={shape[e.verdict]} />
          ))}
        </div>
        {programs.map((p) => (
          <div key={p.slug} className={s.program}>
            <h3 className={s.programName}>
              <Link href={`/work/${p.slug}/`} className="link">
                {p.title}
              </Link>
            </h3>
            <ol className={s.cells}>
              {p.experiments.map((e) => (
                <li key={e.id}>
                  <Link href={`/research/#${experimentAnchor(p.slug, e.id)}`} className={s.cell} data-shape={shape[e.verdict]}>
                    <span className={s.cellTop}>
                      <Glyph shape={shape[e.verdict]} />
                      <span className={s.cellId}>{e.id}</span>
                    </span>
                    <span className={s.cellTitle}>{e.title}</span>
                    <span className="sr-only">, {verdictWord[e.verdict]}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </section>

      <section id="writing" className={`wrap ${s.section}`} aria-labelledby="writing-title">
        <header className={s.sectionHead}>
          <DitherType id="writing-title" className={s.heading} text="Writing" />
          <p className={s.sectionNote}>Incident write-ups and design notes, mostly about things that looked fine and weren&apos;t.</p>
        </header>
        <EssayIndex posts={essays} brief />
      </section>
    </>
  );
}
