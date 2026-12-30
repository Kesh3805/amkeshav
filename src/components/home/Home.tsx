import Link from "next/link";
import { experience, site } from "@/lib/site";
import { YourJson } from "./ParergonDemos";
import s from "./Home.module.css";

const work = [
  [
    "gst-platform",
    "GST platform",
    "Tax filing for accounting firms. I cut its slowest dashboard query from over 3 seconds to under 15 ms.",
  ],
  [
    "questqr",
    "QR campaigns",
    "Redemption that never gives the last item to two people.",
  ],
  [
    "cognitive-substrate",
    "Cognitive Substrate",
    "Memory for AI agents that can replay why a decision was made.",
  ],
  [
    "loams",
    "Loams",
    "A Rust search engine for Qdrant and Elasticsearch clients. I co-maintain it at Ostrium Labs.",
  ],
  ["agora", "AGORA", "A matching engine lab, tested by killing it mid-write."],
  [
    "frontier",
    "FRONTIER",
    "I predicted a 92.9% saving in compute. Measured, it was 6.4% on Windows and 33.6% on Linux.",
  ],
  [
    "temporal-compute",
    "Temporal Compute",
    "A scheduler that lost 170 of 200 scenarios. I closed it and published why.",
  ],
] as const;

export function Home() {
  return (
    <div className={`wrap ${s.page}`} data-surface="paper">
      <section id="top" className={s.intro}>
        <h1>I’m Keshav, a backend engineer in India.</h1>
        <p>
          I work on the GST filing platform at C1X, where wrong numbers cost
          people money. I also build <a href="#work">Parergon</a>, an
          open-source SDK that turns AI answers into interfaces.
        </p>
      </section>

      <section id="work" className={s.parergon}>
        <div className={s.head}>
          <h2>Parergon</h2>
          <p>
            Give it the JSON your app already has and it works out the
            interface. Change a number below and watch. It runs in your browser
            and calls no model.
          </p>
        </div>
        <YourJson />
        <p className={s.links}>
          <a href="https://parergon.ostriumlabs.org/">Website</a>
          <a href="https://parergon.ostriumlabs.org/docs/">Docs</a>
          <a href="https://github.com/Kesh3805/parergon">GitHub</a>
          <Link href="/work/parergon/">Case study</Link>
        </p>
      </section>

      <section id="index" className={s.list}>
        <h2>Other work</h2>
        <ul>
          {work.map(([slug, name, line]) => (
            <li key={slug}>
              <Link href={`/work/${slug}/`}>
                <b>{name}</b>
                <span>{line}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className={s.links}>
          <Link href="/work/">All projects</Link>
          <Link href="/research/">Experiment log</Link>
        </p>
      </section>

      <section className={s.list}>
        <h2>Experience</h2>
        <ul>
          {experience.map((job) => (
            <li key={job.role} className={s.job}>
              <b>{job.role}</b>
              <span>{job.org}</span>
              <span>{job.when}</span>
            </li>
          ))}
        </ul>
        <p className={s.links}>
          <Link href="/resume/">Résumé</Link>
          <a href={site.linkedin}>LinkedIn</a>
        </p>
      </section>
    </div>
  );
}
