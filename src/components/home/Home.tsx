import Link from "next/link";
import type { ReactNode } from "react";
import { stateOf, tallyOf } from "@/components/exhibition/Specimens";
import { AnimatedNumber } from "@/components/kit/AnimatedNumber";
import { Card } from "@/components/kit/Card";
import { CopyButton } from "@/components/kit/CopyButton";
import { Dock } from "@/components/kit/Dock";
import { DotField } from "@/components/kit/DotField";
import { HoverList } from "@/components/kit/HoverList";
import { Magnetic } from "@/components/kit/Magnetic";
import { Marquee } from "@/components/kit/Marquee";
import { Scramble } from "@/components/kit/Scramble";
import { SplitHeadline } from "@/components/kit/SplitHeadline";
import { Tabs } from "@/components/kit/Tabs";
import { TextLoop } from "@/components/kit/TextLoop";
import { experimentAnchor, getPrograms, getWork, type WorkEntry } from "@/lib/content";
import { roomsOf } from "@/lib/rooms";
import { site } from "@/lib/site";
import { Bars, ExperimentGrid, GraphFigure, GstFigure, TemporalFigure } from "./Figures";
import s from "./Home.module.css";

/*
  The homepage (the rebuild of 14 Dec 2026). A dot-field hero, a strip of the numbers that matter, a bento of the
  six works whose evidence can be drawn, each card drawing its own figure as it arrives, the research log as a
  night panel with every experiment as a cell, the full index in tabs by room, and a contact wall.

  The motion vocabulary is borrowed from open-source kits: Motion Primitives (text loop, magnetic, spotlight, tilt,
  animated background, tabs, dock, scroll progress), Kokonut UI (dot field, widget cards), Bklit UI (the chart
  shapes) and anime.js (split headline, scramble, drawing and staggers). Everything is written for this site,
  renders finished first, and holds with scripts off or reduced motion on.
*/

const loop = [
  "GST filing for accounting firms",
  "a Rust data platform, in the open",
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

function CardHead({ w, room, tone }: { w: WorkEntry; room: string; tone?: "light" | "night" | "hot" }) {
  return (
    <div className={s.cardHead}>
      <p className={s.eyebrow}>
        {room}
        {w.org ? ` · ${w.org}` : ""}
      </p>
      <Status w={w} tone={tone} />
    </div>
  );
}

function CaseLink({ w, children }: { w: WorkEntry; children?: ReactNode }) {
  return (
    <Link href={`/work/${w.slug}/`} className={s.caseLink}>
      {children ?? `Read the ${w.short} case`}
      <span aria-hidden="true" className={s.caseArrow}>
        →
      </span>
    </Link>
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

  return (
    <>
      {/* ------------------------------------------------------------ hero */}
      <section id="top" className={s.hero} aria-labelledby="hero-title">
        <DotField />
        <div className={`wrap ${s.heroInner}`}>
          <Link href="/work/frontier/" className={s.island}>
            <span aria-hidden="true" className={s.islandPulse} />
            <span className={s.islandKey}>Latest</span>
            <span>FRONTIER: {fr.status.label.split(" · ")[0]}</span>
            <span aria-hidden="true">→</span>
          </Link>

          <SplitHeadline
            id="hero-title"
            className={s.heroTitle}
            lines={[{ text: "Has to be right." }, { text: "Allowed to be wrong.", className: s.heroTitleAlt }]}
          />

          <p className={s.heroLoop}>
            Keshav builds <TextLoop items={loop} className={s.loopWord} />
          </p>
          <p className={s.heroText}>
            By day, backend systems that have to be right, in production at C1X. On my own time, experiments that are
            allowed to be wrong, and I keep the ones that failed. It is one habit: write down what should happen,
            then check.
          </p>

          <div className={s.heroActions}>
            <Magnetic>
              <a href="#work" className={s.btnPrimary}>
                See the work <span aria-hidden="true">↓</span>
              </a>
            </Magnetic>
            <Magnetic>
              <a href={`mailto:${site.email}`} className={s.btnGhost}>
                Write to me
              </a>
            </Magnetic>
          </div>
        </div>
        <div className={s.heroStack}>
          <Marquee
            label="Tools I have shipped with"
            items={stack.map((t) => (
              <span key={t} className={s.chip}>
                {t}
              </span>
            ))}
          />
        </div>
      </section>

      {/* ------------------------------------------------------------ numbers */}
      <section className={s.numbers} aria-label="In numbers">
        <div className={`wrap ${s.numbersInner}`}>
          <div className={s.stat}>
            <p className={s.statValue}>
              <AnimatedNumber value={15} from={3000} prefix="<" suffix=" ms" />
            </p>
            <p className={s.statLabel}>GST returns-status read at peak, down from over 3,000 ms</p>
          </div>
          <div className={s.stat}>
            <p className={s.statValue}>
              <AnimatedNumber value={work.length} />
            </p>
            <p className={s.statLabel}>works, each saying how far it got</p>
          </div>
          <div className={s.stat}>
            <p className={s.statValue}>
              <AnimatedNumber value={tally.total} />
            </p>
            <p className={s.statLabel}>experiments registered before they ran</p>
          </div>
          <div className={s.stat}>
            <p className={`${s.statValue} ${s.statHot}`}>
              <AnimatedNumber value={tally.failed} />
            </p>
            <p className={s.statLabel}>of them failed, and are kept on the record</p>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ bento */}
      <section id="work" className={s.work} aria-labelledby="work-title">
        <div className="wrap">
          <header className={s.sectionHead}>
            <p className={s.kicker}>
              <Scramble on="view">Selected work</Scramble>
            </p>
            <h2 id="work-title" className={s.sectionTitle}>
              Six works, <span className={s.dim}>each with the number that decided it.</span>
            </h2>
          </header>

          <div className={s.bento}>
            <Card tone="night" className={`${s.cell} ${s.span8}`} labelledBy="c-gst">
              <CardHead w={gst} room={roomOf(gst)} tone="night" />
              <h3 id="c-gst" className={s.cardTitle}>
                One read went from 3,000 ms to <span className={s.hot}>under 15.</span>
              </h3>
              <p className={s.cardText}>
                Return status was derived from GSTR-1 and GSTR-3B on every read. Now each writer emits an event and a
                projection keeps one row current, so the dashboard is one indexed SELECT at filing-deadline peak.
              </p>
              <div className={s.figure}>
                <GstFigure />
              </div>
              <CaseLink w={gst} />
            </Card>

            <Card className={`${s.cell} ${s.span4}`} labelledBy="c-tc">
              <CardHead w={tc} room={roomOf(tc)} />
              <h3 id="c-tc" className={s.cardTitle}>
                My scheduler lost <span className={s.hotText}>170 of 200.</span>
              </h3>
              <p className={s.cardText}>Registered against EDF with five gates before it ran. It passed none, and that is the headline.</p>
              <div className={s.figure}>
                <TemporalFigure />
              </div>
              <CaseLink w={tc} />
            </Card>

            <Card tone="hot" className={`${s.cell} ${s.span4}`} labelledBy="c-fr">
              <CardHead w={fr} room={roomOf(fr)} tone="hot" />
              <h3 id="c-fr" className={s.cardTitle}>
                The model said 92.9%. The clock said 6.4%.
              </h3>
              <p className={s.cardText}>About 92% of a verification is fixed interpreter overhead that no ordering can save.</p>
              <div className={s.figure}>
                <Bars
                  rows={[
                    { label: "Saving the model predicted", value: 92.9, decimals: 1 },
                    { label: "Saving measured on the wall clock", value: 6.4, decimals: 1 },
                  ]}
                />
              </div>
              <CaseLink w={fr} />
            </Card>

            <Card tone="night" className={`${s.cell} ${s.span8}`} labelledBy="c-rg">
              <CardHead w={rg} room={roomOf(rg)} tone="night" />
              <h3 id="c-rg" className={s.cardTitle}>
                A reviewer that may not say <span className={s.hot}>anything it can’t point at.</span>
              </h3>
              <p className={s.cardText}>
                It reads the repository as a graph before the diff. In the auth-bypass fixture it must find the route
                with no guards three hops up, and must not flag the two decoys that share a name.
              </p>
              <div className={s.figure}>
                <GraphFigure />
              </div>
              <CaseLink w={rg} />
            </Card>

            <Card className={`${s.cell} ${s.span6}`} labelledBy="c-loams">
              <CardHead w={loams} room={roomOf(loams)} />
              <h3 id="c-loams" className={s.cardTitle}>
                Your data, in your bucket, speaking the protocols you already use.
              </h3>
              <div className={s.facts}>
                <p>
                  <AnimatedNumber value={80} prefix="~" className={s.factNum} />
                  <span>crates in the Rust monorepo</span>
                </p>
                <p>
                  <AnimatedNumber value={4} className={s.factNum} />
                  <span>wire protocols: Qdrant, Elasticsearch, Postgres, MySQL</span>
                </p>
                <p>
                  <AnimatedNumber value={0} className={s.factNum} />
                  <span>paid editions. Apache-2.0, no open core</span>
                </p>
              </div>
              <CaseLink w={loams} />
            </Card>

            <Card className={`${s.cell} ${s.span6}`} labelledBy="c-ferite">
              <CardHead w={ferite} room={roomOf(ferite)} />
              <h3 id="c-ferite" className={s.cardTitle}>
                A sha256 design, against the die it has to fit.
              </h3>
              <p className={s.cardText}>I built where people meet Ferite: the docs site, its deployment, and its brand.</p>
              <div className={s.figure}>
                <Bars
                  unit=""
                  max={268470}
                  rows={[
                    { label: "Generic gates for the sha256 design (Yosys)", value: 268470, hot: true },
                    { label: "Cell budget of the target die", value: 24000, prefix: "~" },
                  ]}
                />
              </div>
              <CaseLink w={ferite} />
            </Card>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ research log */}
      <section id="research" className={s.log} aria-labelledby="log-title">
        <div className={`wrap ${s.logInner}`}>
          <div className={s.logIntro}>
            <p className={s.kicker}>
              <Scramble on="view">Research log</Scramble>
            </p>
            <h2 id="log-title" className={s.sectionTitle}>
              {tally.total} experiments, <span className={s.dim}>each registered before it ran.</span>
            </h2>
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
      <section id="index" className={s.index} aria-labelledby="index-title">
        <div className="wrap">
          <header className={s.sectionHead}>
            <p className={s.kicker}>
              <Scramble on="view">Index</Scramble>
            </p>
            <h2 id="index-title" className={s.sectionTitle}>
              All {work.length}, <span className={s.dim}>and how far each one got.</span>
            </h2>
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
      <section id="contact" className={s.contact} aria-labelledby="contact-title">
        <div className={`wrap ${s.contactInner}`}>
          <h2 id="contact-title" className={s.contactTitle}>
            {"Something that has to be right,".split(" ").map((w, i) => (
              <span key={i} className={s.lift}>
                {w}{" "}
              </span>
            ))}
            <span className={s.contactAlt}>or worth being wrong about?</span>
          </h2>
          <div className={s.contactRow}>
            <Magnetic strength={0.25}>
              <a href={`mailto:${site.email}`} className={s.mail}>
                {site.email}
              </a>
            </Magnetic>
            <CopyButton value={site.email} label="Copy address" className={s.copy} />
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

      <Dock
        items={[
          { href: "#top", label: "Top", glyph: "↑" },
          { href: "#work", label: "Work", glyph: "W" },
          { href: "#research", label: "Research", glyph: "R" },
          { href: "#index", label: "Index", glyph: "I" },
          { href: "#contact", label: "Write", glyph: "@" },
        ]}
      />
    </>
  );
}
