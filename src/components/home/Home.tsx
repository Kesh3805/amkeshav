import Link from "next/link";
import type { ReactNode } from "react";
import { ClickSpark } from "@/components/bits/ClickSpark";
import { ScrollReveal } from "@/components/bits/ScrollReveal";
import { SplitReveal } from "@/components/bits/SplitReveal";
import { stateOf, tallyOf } from "@/components/exhibition/Specimens";
import { AnimatedNumber } from "@/components/kit/AnimatedNumber";
import { Card } from "@/components/kit/Card";
import { CopyButton } from "@/components/kit/CopyButton";
import { HoverList } from "@/components/kit/HoverList";
import { Magnetic } from "@/components/kit/Magnetic";
import { Scramble } from "@/components/kit/Scramble";
import { Tabs } from "@/components/kit/Tabs";
import { Graph3D } from "@/components/webgl/Graph3D";
import { experimentAnchor, getPrograms, getWork, type WorkEntry } from "@/lib/content";
import { roomsOf } from "@/lib/rooms";
import { site } from "@/lib/site";
import { Bars, ExperimentGrid, GraphFigure, GstFigure, TemporalFigure } from "./Figures";
import { Hero } from "./Hero";
import { WorkTrack } from "./WorkTrack";
import s from "./Home.module.css";

/*
  The homepage, ascended (15 Dec 2026). Six chapters on one scroll:

  1. The opening: a WebGL contour field, one hot line between "has to be right" and "allowed to be wrong".
  2. The habit: one paragraph that lights word by word, and the four numbers that carry it.
  3. Selected work: six panels walked sideways, each with the figure that decided it; ReviewGraph's fixture in 3D.
  4. The research log, as a night panel: every registered experiment as a cell.
  5. The index: every work, by room.
  6. The ask, on the one hot wall.

  Smooth scroll (Lenis), scroll chapters (GSAP ScrollTrigger), text effects written after React Bits, and three.js
  for the field and the graph. Every piece renders finished first and holds with scripts off or reduced motion on.
*/

const loop = [
  "GST filing for accounting firms",
  "a Rust search engine, in the open",
  "a reviewer that reads code as a graph",
  "experiments that are allowed to fail",
];

function Status({ w, tone = "light" }: { w: WorkEntry; tone?: "light" | "night" | "hot" }) {
  return (
    <span className={s.status} data-tone={w.status.tone} data-card={tone}>
      <span aria-hidden="true" className={s.statusDot} />
      {w.status.label}
    </span>
  );
}

function CaseLink({ w, children }: { w: WorkEntry; children?: ReactNode }) {
  return (
    <Link href={`/work/${w.slug}/`} className={s.caseLink} data-cursor="Read">
      {children ?? `Read the ${w.short} case`}
      <span aria-hidden="true" className={s.caseArrow}>
        →
      </span>
    </Link>
  );
}

/**
 * One plate of the work gallery. A ruled strip across the top carries its number, room and state, like the line
 * under a museum plate; below it the headline and text sit beside the figure that decided the work.
 */
function Panel({
  n,
  of,
  w,
  room,
  tone = "light",
  id,
  title,
  text,
  figure,
  wide = false,
}: {
  n: number;
  of: number;
  w: WorkEntry;
  room: string;
  tone?: "light" | "night" | "hot";
  id: string;
  title: ReactNode;
  text?: ReactNode;
  figure: ReactNode;
  wide?: boolean;
}) {
  return (
    <li className={s.panel} data-panel data-wide={wide ? "1" : undefined}>
      <div className={s.panelBody} data-panel-body>
        <Card tone={tone} className={s.panelCard} labelledBy={id} tilt={0}>
          <div className={s.panelGrid}>
            <div className={s.panelTop}>
              <p className={s.panelNo}>
                <span className="sr-only">Work </span>
                {String(n).padStart(2, "0")}
                <span className={s.panelOf}>
                  <span className="sr-only"> of </span>
                  <span aria-hidden="true">/</span>
                  {String(of).padStart(2, "0")}
                </span>
              </p>
              <p className={s.eyebrow}>
                {room}
                {w.org ? ` · ${w.org}` : ""}
              </p>
              <Status w={w} tone={tone} />
            </div>
            <div className={s.panelText}>
              <h3 id={id} className={s.cardTitle}>
                {title}
              </h3>
              {text && <div className={s.cardText}>{text}</div>}
              <CaseLink w={w} />
            </div>
            <div className={s.panelFigure}>{figure}</div>
          </div>
        </Card>
      </div>
    </li>
  );
}

export function Home() {
  const work = getWork();
  const programs = getPrograms();
  const tally = tallyOf(programs);
  const byRoom = roomsOf(work);
  const by = (slug: string) => work.find((w) => w.slug === slug)!;
  const roomOf = (w: WorkEntry) => byRoom.find((r) => r.kind === w.kind)!.name;
  const gst = by("gst-platform");
  const tc = by("temporal-compute");
  const fr = by("frontier");
  const rg = by("reviewgraph");
  const loams = by("loams");
  const ferite = by("ferite");
  const stack = [...new Set(work.flatMap((w) => w.stack))];
  let n = 0;
  const experiments = programs.flatMap((p) =>
    p.experiments.map((e) => ({
      href: `/research/#${experimentAnchor(p.slug, e.id)}`,
      n: String(++n).padStart(2, "0"),
      id: e.id,
      title: e.title,
      program: p.title,
      state: stateOf(e.verdict),
    })),
  );
  const SIX = 6;

  return (
    <>
      <Hero email={site.email} stack={stack} loop={loop} />

      {/* ------------------------------------------------------------ the habit */}
      <section className={s.habit} aria-labelledby="habit-title" data-surface="paper">
        <div className={`wrap ${s.habitInner}`}>
          <p className={s.kicker} id="habit-title">
            <Scramble on="view">One habit</Scramble>
          </p>
          <ScrollReveal
            className={s.habitText}
            text="By day, backend systems that have to be right, in production at C1X. On my own time, experiments that are allowed to be wrong, and I keep the ones that failed. It is one habit: write down what should happen, then check."
          />
          <dl className={s.stats}>
            <div className={s.stat}>
              <dt className={s.statLabel}>GST returns-status read at peak, down from over 3,000 ms</dt>
              <dd className={`${s.statValue} ${s.statHot}`}>
                <AnimatedNumber value={15} from={3000} prefix="<" suffix=" ms" />
              </dd>
            </div>
            <div className={s.stat}>
              <dt className={s.statLabel}>works, each saying how far it got</dt>
              <dd className={s.statValue}>
                <AnimatedNumber value={work.length} />
              </dd>
            </div>
            <div className={s.stat}>
              <dt className={s.statLabel}>experiments registered before they ran</dt>
              <dd className={s.statValue}>
                <AnimatedNumber value={tally.total} />
              </dd>
            </div>
            <div className={s.stat}>
              <dt className={s.statLabel}>of them failed, and are kept on the record</dt>
              <dd className={s.statValue}>
                <AnimatedNumber value={tally.failed} />
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* ------------------------------------------------------------ selected work */}
      <WorkTrack
        count={SIX}
        head={
          <header className={s.sectionHead}>
            <p className={s.kicker}>
              <Scramble on="view">Selected work</Scramble>
            </p>
            <SplitReveal as="h2" id="work-title" className={s.sectionTitle} onScroll>
              Six works, each with the number that decided it.
            </SplitReveal>
          </header>
        }
      >
        <Panel
          n={1}
          of={SIX}
          w={gst}
          room={roomOf(gst)}
          tone="night"
          id="c-gst"
          wide
          title={
            <>
              One read went from 3,000 ms to <span className={s.hot}>under 15.</span>
            </>
          }
          text={
            <p>
              Return status was derived from GSTR-1 and GSTR-3B on every read. Now each writer emits an event and a
              projection keeps one row current, so the dashboard is one indexed SELECT at filing-deadline peak.
            </p>
          }
          figure={<GstFigure />}
        />
        <Panel
          n={2}
          of={SIX}
          w={tc}
          room={roomOf(tc)}
          id="c-tc"
          title={
            <>
              My scheduler lost <span className={s.hotText}>170 of 200.</span>
            </>
          }
          text={<p>Registered against EDF with five gates before it ran. It passed none, and that is the headline.</p>}
          figure={<TemporalFigure />}
        />
        <Panel
          n={3}
          of={SIX}
          w={fr}
          room={roomOf(fr)}
          tone="hot"
          id="c-fr"
          title="The model said 92.9%. The clock said 6.4%."
          text={<p>That was on Windows; a Linux repeat measured 33.6%. On both, most of a verification is fixed overhead that no ordering can save.</p>}
          figure={
            <Bars
              rows={[
                { label: "Saving the model predicted", value: 92.9, decimals: 1 },
                { label: "Saving measured on the wall clock", value: 6.4, decimals: 1 },
              ]}
            />
          }
        />
        <Panel
          n={4}
          of={SIX}
          w={rg}
          room={roomOf(rg)}
          tone="night"
          id="c-rg"
          wide
          title={
            <>
              A reviewer that may not say <span className={s.hot}>anything it can’t point at.</span>
            </>
          }
          text={
            <p>
              It reads the repository as a graph before the diff. In the auth-bypass fixture it must find the route
              with no guards three hops up, and must not flag the two decoys that share a name.
            </p>
          }
          figure={
            <Graph3D>
              <GraphFigure />
            </Graph3D>
          }
        />
        <Panel
          n={5}
          of={SIX}
          w={loams}
          room={roomOf(loams)}
          id="c-loams"
          title="Search over your own storage, for the clients you already use."
          figure={
            <div className={s.facts}>
              <p>
                <AnimatedNumber value={60} prefix="~" className={s.factNum} />
                <span>crates in the Rust workspace</span>
              </p>
              <p>
                <AnimatedNumber value={2} className={s.factNum} />
                <span>compatible APIs, Qdrant and Elasticsearch, plus Arrow Flight SQL</span>
              </p>
              <p>
                <AnimatedNumber value={0} className={s.factNum} />
                <span>paid editions. Apache-2.0, no open core</span>
              </p>
            </div>
          }
        />
        <Panel
          n={6}
          of={SIX}
          w={ferite}
          room={roomOf(ferite)}
          id="c-ferite"
          title="A sha256 design, against the die it has to fit."
          text={<p>Ferite publishes the result that goes against it: its hash and cipher designs need seven to eleven times the die’s cell budget.</p>}
          figure={
            <Bars
              unit=""
              max={268470}
              rows={[
                { label: "Generic gates for the sha256 design (Yosys)", value: 268470, hot: true },
                { label: "Cell budget of the target die", value: 24000, prefix: "~" },
              ]}
            />
          }
        />
      </WorkTrack>

      {/* ------------------------------------------------------------ research log */}
      <section id="research" className={s.log} aria-labelledby="log-title" data-surface="night">
        <div className={`wrap ${s.logInner}`}>
          <div className={s.logIntro}>
            <p className={s.kicker}>
              <Scramble on="view">Research log</Scramble>
            </p>
            <SplitReveal as="h2" id="log-title" className={s.sectionTitle} onScroll>
              {`${tally.total} experiments, each registered before it ran.`}
            </SplitReveal>
            <dl className={s.tally}>
              <div data-k="held">
                <dt>Held</dt>
                <dd>
                  <AnimatedNumber value={tally.held} />
                </dd>
              </div>
              <div data-k="failed">
                <dt>Failed</dt>
                <dd>
                  <AnimatedNumber value={tally.failed} />
                </dd>
              </div>
              <div data-k="open">
                <dt>Open</dt>
                <dd>
                  <AnimatedNumber value={tally.open} />
                </dd>
              </div>
            </dl>
            <p className={s.logText}>
              Filled cells held, hot cells failed, outlined cells are still open. Each opens its record: the hypothesis,
              what would count as failure, and what happened.
            </p>
            <ExperimentGrid items={experiments} />
          </div>

          <div className={s.logLists}>
            {programs.map((p) => (
              <div key={p.slug} className={s.logGroup}>
                <p className={s.logGroupTitle}>
                  <Link href={`/work/${p.slug}/`}>{p.title}</Link>
                  <span>{p.experiments.length}</span>
                </p>
                <HoverList
                  ordered
                  label={`${p.title} experiments`}
                  className={s.logList}
                  items={p.experiments.map((e) => {
                    const st = stateOf(e.verdict);
                    return {
                      key: e.id,
                      node: (
                        <Link href={`/research/#${experimentAnchor(p.slug, e.id)}`} className={s.logRow} data-scramble-host>
                          <Scramble className={s.logId} chars="A-Z0-9">
                            {e.id}
                          </Scramble>
                          <span className={s.logTitle}>{e.title}</span>
                          <span className={s.logState} data-state={st}>
                            {st === "held" ? "Held" : st === "failed" ? "Failed" : "Open"}
                          </span>
                        </Link>
                      ),
                    };
                  })}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ index */}
      <section id="index" className={s.index} aria-labelledby="index-title" data-surface="paper">
        <div className="wrap">
          <header className={s.sectionHead}>
            <p className={s.kicker}>
              <Scramble on="view">Index</Scramble>
            </p>
            <SplitReveal as="h2" id="index-title" className={s.sectionTitle} onScroll>
              {`All ${work.length}, and how far each one got.`}
            </SplitReveal>
          </header>
          <Tabs
            label="Works by room"
            tabs={byRoom.map((r) => ({
              id: r.id,
              label: r.name,
              count: r.works.length,
              panel: (
                <div className={s.room}>
                  <p className={s.roomText}>{r.text}</p>
                  <HoverList
                    label={r.name}
                    className={s.rows}
                    items={r.works.map((w) => ({
                      key: w.slug,
                      node: (
                        <Link href={`/work/${w.slug}/`} className={s.row} data-scramble-host>
                          <span className={s.rowName}>{w.short}</span>
                          <span className={s.rowText}>{w.summary}</span>
                          <Status w={w} />
                          <span aria-hidden="true" className={s.rowArrow}>
                            →
                          </span>
                        </Link>
                      ),
                    }))}
                  />
                </div>
              ),
            }))}
          />
        </div>
      </section>

      {/* ------------------------------------------------------------ contact */}
      <section id="contact" className={s.contact} aria-labelledby="contact-title" data-surface="hot">
        <div className={`wrap ${s.contactInner}`}>
          <p className={s.contactKicker}>Write to me</p>
          <SplitReveal as="h2" id="contact-title" className={s.contactTitle} onScroll>
            Something that has to be right, or worth being wrong about?
          </SplitReveal>
          <div className={s.contactRow}>
            <Magnetic strength={0.25}>
              <a href={`mailto:${site.email}`} className={s.mail} data-cursor="Email">
                {site.email}
              </a>
            </Magnetic>
            <ClickSpark>
              <CopyButton value={site.email} label="Copy address" className={s.copy} />
            </ClickSpark>
          </div>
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
      </section>
    </>
  );
}
