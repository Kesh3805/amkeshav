import Link from "next/link";
import type { ReactNode } from "react";
import { stateOf, tallyOf } from "@/components/exhibition/Specimens";
import { Stage } from "@/components/stage/Stage";
import { experimentAnchor, getPrograms, getWork, type WorkEntry } from "@/lib/content";
import { roomsOf } from "@/lib/rooms";
import { site } from "@/lib/site";
import s from "./Home.module.css";

/*
  The homepage is one scene. A few hundred blocks sit behind the page and rebuild themselves into each piece of
  work as you scroll: the name, the GST query's 200 blocks of 15 ms falling to one, Temporal Compute's 200
  scenarios, FRONTIER's modelled saving draining to the measured one, every registered experiment, ReviewGraph's
  impact graph. Each chapter paints the screen in its own colour. (src/components/stage)

  The text never depends on the scene: every figure the blocks draw is written in the chapter beside them, and
  without script, WebGL or motion the chapters read in order in their own colours.
*/

function Chapter({
  id,
  formation,
  world,
  backdrop,
  counter,
  tall,
  children,
}: {
  id: string;
  formation: string;
  world: string;
  backdrop?: string;
  counter?: string;
  tall?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={`${s.chapter} ${tall ? s.tall : ""}`}
      data-chapter={formation}
      data-world={world}
      data-backdrop={backdrop}
      data-counter={counter}
      aria-labelledby={`${id}-title`}
    >
      <div className={`wrap ${s.track}`}>{children}</div>
    </section>
  );
}

function Beat({ children, last }: { children: ReactNode; last?: boolean }) {
  return <div className={`${s.beat} ${last ? s.lastBeat : ""}`}>{children}</div>;
}

function Eyebrow({ n, children }: { n: string; children: ReactNode }) {
  return (
    <p className={s.eyebrow}>
      <span className={s.n}>{n}</span>
      {children}
    </p>
  );
}

function CaseLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={s.caseLink}>
      {children}
      <span aria-hidden="true" className={s.arrow}>
        →
      </span>
    </Link>
  );
}

function Rows({ works, title }: { works: WorkEntry[]; title: string }) {
  return (
    <div className={s.rowsBlock}>
      <p className={s.rowsTitle}>{title}</p>
      <ul className={s.rows}>
        {works.map((w) => (
          <li key={w.slug}>
            <Link href={`/work/${w.slug}/`} className={s.row}>
              <span className={s.rowName}>{w.short}</span>
              <span className={s.rowText}>{w.summary}</span>
              <span className={s.rowMeta}>{w.status.label}</span>
              <span aria-hidden="true" className={s.rowArrow}>
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Home() {
  const work = getWork();
  const programs = getPrograms();
  const tally = tallyOf(programs);
  const experiments = programs.flatMap((p) => p.experiments.map((e) => stateOf(e.verdict)));
  const others = (kind: WorkEntry["kind"], skip: string) => work.filter((w) => w.kind === kind && w.slug !== skip);
  const rooms = roomsOf(work);

  return (
    <div className={s.home}>
      <Stage data={{ experiments }} />

      <Chapter id="top" formation="hero" world="cobalt">
        <div className={s.hero}>
          <p className={s.hint} aria-hidden="true">
            <span className={s.hintMouse}>Knock the letters out of place. They put themselves back.</span>
            <span className={s.hintTouch}>Tap the letters.</span>
          </p>
          <div className={s.heroBottom}>
            <div>
              <p className={s.who}>Keshav, backend engineer</p>
              <h1 id="top-title" className={s.headline}>
                Has to be right. <em>Allowed to be wrong.</em>
              </h1>
            </div>
            <div className={s.heroSide}>
              <p className={s.lede}>
                By day I build backend systems that have to be right: GST filing for accounting firms, multi-tenant
                commerce, a conversational AI gateway. On my own time I run experiments that are allowed to be
                wrong, and keep the ones that failed. It is one habit: write down what should happen, then check.
              </p>
              <div className={s.actions}>
                <a href={`mailto:${site.email}`} className={s.primary}>
                  Write to me
                </a>
                <a href="#production" className={s.secondary}>
                  See the work <span aria-hidden="true">↓</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </Chapter>

      <Chapter id="production" formation="gst" world="saffron" counter="gst" tall>
        <Beat>
          <Eyebrow n="01">Production · GST platform, built at C1X Inc. (jpteam)</Eyebrow>
          <h2 id="production-title" className={s.title}>
            Every block is <em>fifteen milliseconds.</em>
          </h2>
          <p className={s.text}>
            At peak load, the query behind the GST returns-status dashboard needed more than 200 of them: over
            3,000 ms, exactly when filing deadlines fill the screen.
          </p>
        </Beat>
        <Beat>
          <h3 className={s.sub}>The change</h3>
          <p className={s.text}>
            Return status wasn&rsquo;t stored anywhere; every read derived it from GSTR-1 and GSTR-3B. Now each
            writer emits an event naming the account, GSTIN and period, and a projection keeps one row up to date. A
            TTL cache and a materialised view were rejected: both go stale right after a filing.
          </p>
        </Beat>
        <Beat last>
          <h3 className={s.sub}>Now it takes less than one.</h3>
          <p className={s.text}>
            The read is one indexed SELECT: under 15 ms at peak. What it cost is a contract. Every writer that
            changes return state must emit the event, and freshness is a short bounded window rather than a
            guarantee.
          </p>
          <CaseLink href="/work/gst-platform/">The GST case study</CaseLink>
        </Beat>
        <Rows works={others("professional", "gst-platform")} title="Also in production" />
      </Chapter>

      <Chapter id="research" formation="temporal" world="mint" backdrop="170" tall>
        <Beat>
          <Eyebrow n="02">Research · Temporal Compute</Eyebrow>
          <h2 id="research-title" className={s.title}>
            200 scenarios. <em>My scheduler lost 170 of them.</em>
          </h2>
          <p className={s.text}>
            What computation is still worth doing when its value depends on when it finishes? I registered a
            temporal-utility scheduler against EDF, with five gates it had to pass, before it ran.
          </p>
        </Beat>
        <Beat last>
          <p className={s.text}>
            It won 15 scenarios, tied 15 and lost 170. Total utility came out 5.07% below EDF, 1,203 cloud jobs
            expired before they started (EDF let 37), and it passed none of its five gates. That result is the
            headline of the project, not a footnote.
          </p>
          <ul className={s.key}>
            <li data-k="win">Raised, blue: a win</li>
            <li data-k="tie">Turned, light: a tie</li>
            <li data-k="loss">Dark: a loss</li>
          </ul>
          <CaseLink href="/work/temporal-compute/">Temporal Compute</CaseLink>
        </Beat>
      </Chapter>

      <Chapter id="frontier" formation="frontier" world="coral" counter="exp9" tall>
        <Beat>
          <Eyebrow n="03">Research · FRONTIER, at Ostrium Labs</Eyebrow>
          <h2 id="frontier-title" className={s.title}>
            The model said 92.9%. <em>The clock said 6.4%.</em>
          </h2>
          <p className={s.text}>
            FRONTIER asks whether choosing which attempt runs next gets more independently verified results out of
            a fixed compute budget. Experiment 9 checked whether the saving my cost model predicted was real.
          </p>
        </Beat>
        <Beat last>
          <p className={s.text}>
            Measured on the wall clock, the saving was 6.4%. About 92% of a verification&rsquo;s cost turned out to
            be fixed interpreter overhead, which no choice of order can save. Each raised block is one percentage
            point, rounded.
          </p>
          <CaseLink href="/work/frontier/">FRONTIER</CaseLink>
        </Beat>
      </Chapter>

      <Chapter id="log" formation="log" world="night" backdrop={String(tally.total)}>
        <Beat last>
          <h2 id="log-title" className={s.title}>
            {tally.total} experiments, <em>each registered before it ran.</em>
          </h2>
          <p className={s.text}>
            {tally.held} held, {tally.failed} failed and {tally.open} are still open. Each one is a block: held ones
            stand square, failed ones are turned on their corner, open ones wait at the back.
          </p>
        </Beat>
        <div className={s.log}>
          {programs.map((p) => (
            <div key={p.slug} className={s.logGroup}>
              <p className={s.rowsTitle}>{p.title}</p>
              <ol className={s.logList}>
                {p.experiments.map((e) => {
                  const st = stateOf(e.verdict);
                  return (
                    <li key={e.id}>
                      <Link href={`/research/#${experimentAnchor(p.slug, e.id)}`} className={s.logRow} data-state={st}>
                        <span className={s.logId}>{e.id}</span>
                        <span className={s.logTitle}>{e.title}</span>
                        <span className={s.logState}>
                          {st === "held" ? "Held" : st === "failed" ? "Failed" : "Open"}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
          <CaseLink href="/research/">The research log</CaseLink>
        </div>
      </Chapter>

      <Chapter id="reviewgraph" formation="graph" world="lilac" backdrop="0.993" tall>
        <Beat>
          <Eyebrow n="04">Independent · ReviewGraph</Eyebrow>
          <h2 id="reviewgraph-title" className={s.title}>
            A reviewer that may not say <em>anything it can&rsquo;t point at.</em>
          </h2>
          <p className={s.text}>
            ReviewGraph reads the repository as a graph before it reads the diff. This is its auth-bypass fixture:
            the changed method, in red at the centre, and what depends on it: a chain of two callers up to a route
            with no guards, an overridden interface method and a covering test.
          </p>
        </Beat>
        <Beat last>
          <p className={s.text}>
            Turn it far enough and the base graph shows the permission check the change removed. The two decoys
            outside share a name with the change and must not be flagged. Risk: critical, 0.993, from three rules.
            Real pull requests reviewed end to end so far: none yet.
          </p>
          <CaseLink href="/work/reviewgraph/">ReviewGraph</CaseLink>
        </Beat>
        <Rows works={others("independent", "reviewgraph")} title="Also independent" />
      </Chapter>

      <Chapter id="index" formation="cloud" world="paper">
        <Beat last>
          <h2 id="index-title" className={s.title}>
            All {work.length}, <em>and how far each one got.</em>
          </h2>
        </Beat>
        <div className={s.index}>
          {rooms.map((r) => (
            <Rows key={r.id} works={r.works} title={r.name} />
          ))}
        </div>
      </Chapter>

      <Chapter id="contact" formation="contact" world="cobalt">
        <div className={s.contact}>
          <h2 id="contact-title" className={s.contactTitle}>
            Something that has to be right, <em>or worth being wrong about?</em>
          </h2>
          <a href={`mailto:${site.email}`} className={s.mail}>
            {site.email}
          </a>
          <ul className={s.elsewhere}>
            <li>
              <a href={site.github}>GitHub</a>
            </li>
            <li>
              <a href={site.linkedin}>LinkedIn</a>
            </li>
            <li>
              <a href={site.ostrium}>Ostrium Labs</a>
            </li>
          </ul>
        </div>
      </Chapter>
    </div>
  );
}
