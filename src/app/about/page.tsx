import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/chrome/PageHead";
import { experience } from "@/lib/site";
import s from "./about.module.css";

export const metadata: Metadata = {
  title: "About",
  description: "Keshav is a software engineer at C1X Inc. and a co-maintainer at Ostrium Labs.",
};

export default function AboutPage() {
  return (
    <>
      <PageHead title="About">
        <p>
          I’m Keshav, a software engineer based in India. I work on the backend of a GST filing platform at C1X and
          co-maintain open-source software at Ostrium Labs.
        </p>
        <p>
          <Link className="link" href="/resume/">
            Read or print my résumé →
          </Link>
        </p>
      </PageHead>
      <div className={`wrap ${s.grid}`}>
        <section className={s.block}>
          <h2 className={s.h}>What keeps me curious</h2>
          <p>
            Imagine accepting a batch of invoices. The government portal times out. Did the update go through?
            That’s the kind of question I spend my day answering in code. A blind retry can make things worse.
          </p>
          <p>
            At C1X, I work on the ledger, reconciliation and document extraction services. On the{" "}
            <Link className="link" href="/work/gst-platform/">
              GST platform
            </Link>
            , I hold a batch for reconciliation if its outcome is unknown.
          </p>
        </section>
        <section className={s.block}>
          <h2 className={s.h}>Outside work</h2>
          <p>
            I like being able to retrace a decision. That’s why I built{" "}
            <Link className="link" href="/work/cognitive-substrate/">
              Cognitive Substrate
            </Link>
            . If an agent says a deployment is safe, I want to know what evidence it saw and whether it would give
            the same answer today.
          </p>
          <p>
            With{" "}
            <Link className="link" href="/work/parergon/">
              Parergon
            </Link>
            , I’m working on the same problem from the reader’s side. When a chatbot gives you a total, you should
            be able to open it, check the rows and change an assumption.
          </p>
        </section>
        <section className={s.block}>
          <h2 className={s.h}>Experience</h2>
          <ol className={s.timeline}>
            {experience.map((x) => (
              <li key={x.role}>
                <span className="label">{x.when}</span>
                <span>
                  {x.role}
                  <br />
                  {x.org}
                </span>
              </li>
            ))}
          </ol>
        </section>
        <section className={s.block}>
          <h2 className={s.h}>Tools I use</h2>
          <p>
            I use TypeScript and NestJS with PostgreSQL, MySQL and Redis for production services. I use Rust for
            storage and agent memory, C++ for matching engines and Python for experiments.
          </p>
          <p>
            I’m interested in backend and AI infrastructure teams working on reliability, developer tools and
            evaluation.
          </p>
          <Link className="link" href="/work/">
            Browse projects and stacks →
          </Link>
        </section>
      </div>
    </>
  );
}
