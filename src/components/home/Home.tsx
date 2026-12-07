import Link from "next/link";
import { CostModel } from "@/components/figures/CostModel";
import { BeliefTrace, Exp009Figure, GstReadFigure, ReadPathDiagram } from "@/components/figures/Evidence";
import { ToneMark, VerdictMark } from "@/components/figures/Status";
import { experimentAnchor, getExp009Nomogram, getPrograms, getWork, getWorkBySlug, getWriting, type WorkEntry } from "@/lib/content";
import type { Experiment } from "@/lib/schema";
import { site } from "@/lib/site";
import { HomeMotion } from "./HomeMotion";
import s from "./Home.module.css";

/*
  The homepage as an engineering publication (the redesign of 7 Dec 2026). The five-second test: what Keshav
  builds (the statement and its deck), one concrete result (the two figures in the opening spread), and where to
  click to see how it was done (each figure's own link). Then three stories at the size they deserve, a scannable
  research log, the essays, and how to reach him.
*/

const STORIES = ["gst-platform", "cognitive-substrate", "frontier"] as const;
const FIRST_ESSAYS = ["gst-returns-read-model", "redis-bullmq-namespace-bug"];
const kind = { professional: "Production", independent: "Independent", "open-source": "Open source", research: "Research" } as const;
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const month = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

/** What an experiment observed, in one line: its effect if it has one, else its result's first sentence. */
function observed(e: Experiment) {
  if (e.effect) {
    const { estimate, low, high, unit, label } = e.effect;
    const sign = estimate > 0 && !unit.startsWith("%") ? "+" : "";
    return `${sign}${estimate} ${unit} [${low}, ${high}] · ${label}`;
  }
  return e.result.length <= 90 ? e.result : e.result.split(/(?<=\.)\s/)[0];
}

function Story({
  n,
  w,
  outcome,
  links,
  figure,
  layout,
}: {
  n: number;
  w: WorkEntry;
  outcome: string;
  links: { href: string; text: string }[];
  figure: React.ReactNode;
  layout: "figure-right" | "figure-left";
}) {
  return (
    <article className={s.story} data-layout={layout} aria-labelledby={`story-${w.slug}`}>
      <div className={s.storyText}>
        <p className={s.mono}>
          {String(n).padStart(2, "0")} · {kind[w.kind]}
          {w.org ? ` · ${w.org}` : ""}
        </p>
        <h3 id={`story-${w.slug}`} className={s.storyTitle}>
          <Link href={`/work/${w.slug}/`}>{w.short}</Link>
        </h3>
        <p className={s.outcome}>{outcome}</p>
        <dl className={s.storyMeta}>
          <div>
            <dt className={s.mono}>My part</dt>
            <dd>{w.role}</dd>
          </div>
          <div>
            <dt className={s.mono}>State</dt>
            <dd>
              <ToneMark tone={w.status.tone} label={w.status.label} />
            </dd>
          </div>
        </dl>
        <ul className={s.storyLinks}>
          {links.map((l) =>
            l.href.startsWith("/") ? (
              <li key={l.href}>
                <Link href={l.href}>
                  {l.text} <span className={s.arrow} aria-hidden>→</span>
                </Link>
              </li>
            ) : (
              <li key={l.href}>
                <a href={l.href}>
                  {l.text} <span aria-hidden>↗</span>
                </a>
              </li>
            ),
          )}
        </ul>
      </div>
      <div className={s.storyFigure}>{figure}</div>
    </article>
  );
}

export function Home() {
  const [gst, cs, frontier] = STORIES.map((slug) => getWorkBySlug(slug));
  const rest = getWork().filter((w) => !(STORIES as readonly string[]).includes(w.slug));
  const programs = getPrograms();
  const exp009 = getExp009Nomogram();
  const writing = getWriting();
  const essays = [
    ...FIRST_ESSAYS.map((slug) => writing.find((w) => w.slug === slug)).filter((w) => !!w),
    ...writing.filter((w) => !FIRST_ESSAYS.includes(w.slug)),
  ];
  const log = programs
    .flatMap((p) => p.experiments.filter((e) => e.date).map((e) => ({ program: p.title, slug: p.slug, ...e })))
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "") || b.id.localeCompare(a.id, "en", { numeric: true }))
    .slice(0, 8);
  const recorded = programs.reduce((n, p) => n + p.experiments.filter((e) => e.verdict !== "not-run").length, 0);

  return (
    <div className={s.home}>
      {/* ------------------------------------------------------------ opening */}
      <section className={`wrap ${s.opening}`} aria-labelledby="statement">
        <h1 id="statement" className={s.statement}>
          <span>I build backends</span> <span>that have to be right,</span> <span className={s.second}>and run experiments</span>{" "}
          <span className={s.second}>that are allowed to be wrong.</span>
        </h1>
        <div className={s.deck}>
          <p>
            Software engineer at jpteam / C1X Inc., where I&apos;m a primary contributor to a GST compliance platform in
            production. On my own time I build research systems in Rust and publish what the measurements say, including
            when they say no.
          </p>
          <nav className={s.index} aria-label="On this page">
            <a href="#work">Selected work</a>
            <a href="#research">Research log</a>
            <a href="#writing">Writing</a>
            <a href="#contact">Contact</a>
          </nav>
        </div>
        <div className={s.spread}>
          <GstReadFigure />
          <Exp009Figure modelled={exp009.savingModelled} measured={exp009.savingMeasured} ci={exp009.savingMeasuredCi} />
        </div>
      </section>

      {/* ------------------------------------------------------------ selected work */}
      <section id="work" className={`wrap ${s.section}`} aria-labelledby="work-title">
        <header className={s.sectionHead}>
          <h2 id="work-title" className={s.sectionTitle}>
            Selected work
          </h2>
          <p className={s.mono}>Three stories · {rest.length} more in the index</p>
        </header>

        {gst && (
          <Story
            n={1}
            w={gst}
            layout="figure-right"
            outcome="Return-status reads went from 3,000+ ms to under 15 ms at peak, by turning the read path around: the filing writers keep one projected row per client and period fresh, so the dashboard reads a single indexed row."
            links={[
              { href: "/writing/gst-returns-read-model/", text: "The read-model write-up" },
              { href: "/work/gst-platform/", text: "Case study" },
            ]}
            figure={<ReadPathDiagram />}
          />
        )}
        {cs && (
          <Story
            n={2}
            w={cs}
            layout="figure-left"
            outcome="Memory for AI agents that can explain itself. When a belief is refuted, the store revises it, and any earlier decision can be replayed exactly, or as of what is known now, to see whether it would still be made."
            links={[
              { href: "/work/cognitive-substrate/", text: "Case study" },
              { href: "https://github.com/Kesh3805/cognitive-substrate/blob/main/docs/demo.md", text: "Run the one-command demo" },
            ]}
            figure={<BeliefTrace />}
          />
        )}
        {frontier && (
          <Story
            n={3}
            w={frontier}
            layout="figure-right"
            outcome="Stopping verification at the first failing case promised a 92.9% saving and measured 6.4%. Most of a verification's time is a fixed start-up paid before the first case runs, so stopping early can only trim the small part after it. Move k to see it."
            links={[
              { href: "/research/#frontier-exp-009", text: "The exp-009 record" },
              { href: "/work/frontier/", text: "Case study and full nomogram" },
            ]}
            figure={<CostModel fit={exp009.fit} measured={exp009.savingMeasured} />}
          />
        )}

        <div className={s.more}>
          <h3 className={s.moreTitle}>More work</h3>
          <ol className={s.projectIndex}>
            {rest.map((w) => (
              <li key={w.slug}>
                <Link href={`/work/${w.slug}/`} className={s.projectRow}>
                  <span className={s.projectName}>{w.short}</span>
                  <span className={s.projectSummary}>{w.summary}</span>
                  <span className={s.projectState}>
                    <ToneMark tone={w.status.tone} label={w.status.label} />
                  </span>
                  <span className={s.arrow} aria-hidden>
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ol>
          <p className={s.allLink}>
            <Link href="/work/">The full work index, grouped by kind →</Link>
          </p>
        </div>
      </section>

      {/* ------------------------------------------------------------ research log */}
      <section id="research" className={`wrap ${s.section}`} aria-labelledby="research-title">
        <header className={s.sectionHead}>
          <h2 id="research-title" className={s.sectionTitle}>
            Research log
          </h2>
          <p className={s.mono}>
            {programs.length} programs · {recorded} experiments run · every verdict kept
          </p>
        </header>
        <ul className={s.programs}>
          {programs.map((p) => (
            <li key={p.slug}>
              <Link href={`/research/#${p.slug}`} className={s.program}>
                <span className={s.mono}>{p.title}</span>
                <span className={s.programQ}>{p.question}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className={s.logHead} aria-hidden="true">
          <span>Date</span>
          <span>Question asked</span>
          <span>Verdict</span>
          <span>Observed</span>
        </div>
        <ol className={s.log}>
          {log.map((e) => (
            <li key={`${e.slug}-${e.id}`}>
              <Link href={`/research/#${experimentAnchor(e.slug, e.id)}`} className={s.entry}>
                <time className={s.entryDate} dateTime={e.date}>
                  {day.format(new Date(`${e.date}T00:00:00Z`))}
                </time>
                <span className={s.entryQ}>
                  <span className={s.mono}>
                    {e.program} · {e.id}
                  </span>
                  <span className={s.entryTitle}>{e.title}</span>
                </span>
                <span className={s.entryVerdict}>
                  <VerdictMark verdict={e.verdict} />
                </span>
                <span className={s.entryResult}>{observed(e)}</span>
              </Link>
            </li>
          ))}
        </ol>
        <p className={s.allLink}>
          <Link href="/research/">Every experiment, with setup, limits and source →</Link>
        </p>
      </section>

      {/* ------------------------------------------------------------ writing */}
      <section id="writing" className={`wrap ${s.section}`} aria-labelledby="writing-title">
        <header className={s.sectionHead}>
          <h2 id="writing-title" className={s.sectionTitle}>
            Writing
          </h2>
          <p className={s.mono}>{writing.length} essays · incident write-ups and design notes</p>
        </header>
        <ol className={s.essays}>
          {essays.map((w) => (
            <li key={w.slug}>
              <Link href={`/writing/${w.slug}/`} className={s.essay}>
                <span className={s.essayTitle}>{w.title}</span>
                <span className={s.essayDesc}>{w.description}</span>
                <time className={s.essayDate} dateTime={w.publishedAt.toISOString()}>
                  {month.format(w.publishedAt)} · {w.minutes} min
                </time>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* ------------------------------------------------------------ contact */}
      <section id="contact" className={`wrap ${s.contact}`} aria-labelledby="contact-title">
        <h2 id="contact-title" className={s.contactTitle}>
          Get in touch
        </h2>
        <ul className={s.contactLinks}>
          <li>
            <a href={`mailto:${site.email}`}>
              <span className={s.mono}>Email</span>
              <span className={s.contactValue}>{site.email}</span>
            </a>
          </li>
          <li>
            <a href={site.github}>
              <span className={s.mono}>GitHub</span>
              <span className={s.contactValue}>github.com/Kesh3805 ↗</span>
            </a>
          </li>
          <li>
            <a href={site.linkedin}>
              <span className={s.mono}>LinkedIn</span>
              <span className={s.contactValue}>linkedin.com/in/keshav-ashokkumar ↗</span>
            </a>
          </li>
        </ul>
      </section>

      <HomeMotion />
    </div>
  );
}
