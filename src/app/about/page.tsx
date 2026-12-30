import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/chrome/PageHead";
import { Materials } from "@/components/exhibition/Materials";
import { site } from "@/lib/site";
import s from "./about.module.css";

export const metadata: Metadata = {
  title: "About",
  description: "Keshav is a software engineer at C1X Inc. (jpteam) and a co-maintainer at Ostrium Labs.",
};

const timeline = [
  { when: "May 2026 — now", what: "Software Engineer, C1X Inc. (jpteam)", note: "Full-time" },
  { when: "Aug 2025 — May 2026", what: "Software Engineering Intern, C1X Inc. (jpteam)", note: "Internship" },
];


export default function AboutPage() {
  return (
    <>
      <PageHead title="About">
        <p>
          I&apos;m Keshav. I build production backends at C1X Inc. (jpteam), and on my own time I build and test things
          whose answers I don&apos;t know yet.
        </p>
      </PageHead>

      <div className={`wrap ${s.grid}`}>
        <section className={s.block} aria-labelledby="a-build">
          <h2 id="a-build" className={s.h}>
            What I build
          </h2>
          <p>
            At work: production backends across FinTech compliance, document AI, enterprise conversational AI and
            high-concurrency campaign platforms. Most of that time has gone into a{" "}
            <Link href="/work/gst-platform" className="link">
              GST compliance and document-AI platform
            </Link>
            , where I&apos;m a primary contributor to the core domain service and the extraction worker — ledgers with
            correct tax math, reconciliation with the government portal, return filing, durable notifications, and the
            boundary between tenants.
          </p>
          <p>
            On my own time, things one step further out:{" "}
            <Link href="/work/cognitive-substrate" className="link">
              a memory store for agents that can replay its own decisions
            </Link>
            , a{" "}
            <Link href="/work/reviewgraph" className="link">
              pull-request reviewer built on a code graph
            </Link>
            , a{" "}
            <Link href="/work/agora" className="link">
              lab for exchange matching engines
            </Link>{" "}
            where the fast order books must match a simple one event for event, and{" "}
            <Link href="/work/parergon" className="link">
              Parergon
            </Link>
            , a React and Angular SDK that turns AI tool results into interactive charts and tables. I also co-maintain{" "}
            <Link href="/work/loams" className="link">
              Loams
            </Link>{" "}
            at Ostrium Labs.
          </p>
        </section>

        <section className={s.block} aria-labelledby="a-attention">
          <h2 id="a-attention" className={s.h}>
            How the work changed
          </h2>
          <p>
            I started with the parts of a system that decide whether it&apos;s correct under load and under failure, and
            kept running into questions underneath them that don&apos;t have answers yet: when computation is worth doing,
            how much verification a result needs, what a deadline does to the value of an answer.
          </p>
          <p>
            A scheduler for jobs whose value depends on when they finish turned into{" "}
            <Link href="/work/temporal-compute" className="link">
              Temporal Compute
            </Link>
            , whose first registered experiment lost to EDF. A question about verified results under a fixed budget turned
            into{" "}
            <Link href="/work/frontier" className="link">
              FRONTIER
            </Link>
            . The most useful thing I&apos;ve learned to do with an experiment is to write down what it should show before
            it runs, and keep the result on the page when it doesn&apos;t.
          </p>
        </section>

        <section className={s.block} aria-labelledby="a-now">
          <h2 id="a-now" className={s.h}>
            Now
          </h2>
          <ul className={s.now}>
            <li>
              <strong>AGORA</strong> — the reference exchange, the pooled order books and the crash-safe journal are built.
              Next is the market-data feed.
            </li>
            <li>
              <strong>Parergon</strong> is on npm in public alpha. I want to see how much work it saves when a team
              adds a new tool to an existing chat app.
            </li>
            <li>
              <strong>FRONTIER</strong> — exp-013 found the moderate-budget loss in the pessimistic tail of the hint prior.
              Softening it narrowed the gap to round-robin without closing it.
            </li>
            <li>
              <strong>Temporal Compute</strong> — closed. Six studies, and none beat a strong baseline.
            </li>
          </ul>
          <p className="label">December 2026</p>
        </section>

        <section className={s.block} aria-labelledby="a-time">
          <h2 id="a-time" className={s.h}>
            Where
          </h2>
          <ol className={s.timeline}>
            {timeline.map((t) => (
              <li key={t.when}>
                <span className="label">{t.when}</span>
                <span>{t.what}</span>
                <span className={s.note}>{t.note}</span>
              </li>
            ))}
            <li>
              <span className="label">Ongoing</span>
              <span>Co-maintainer, Ostrium Labs</span>
              <span className={s.note}>Loams · Ferite</span>
            </li>
          </ol>
        </section>

        <section className={`${s.block} ${s.wide}`} aria-labelledby="a-stack">
          <h2 id="a-stack" className={s.h}>
            Tools I&apos;ve shipped with
          </h2>
          <Materials />
        </section>

        <section className={`${s.block} ${s.wide}`} aria-labelledby="a-contact">
          <h2 id="a-contact" className={s.h}>
            Contact
          </h2>
          <p className={s.contact}>
            <a href={`mailto:${site.email}`} className={`link ${s.mail}`}>
              {site.email}
            </a>
          </p>
          <p className={s.elsewhere}>
            <a href={site.github} className="link">
              GitHub
            </a>
            <a href={site.linkedin} className="link">
              LinkedIn
            </a>
            <a href={site.ostrium} className="link">
              Ostrium Labs
            </a>
          </p>
        </section>
      </div>
    </>
  );
}
