import Link from "next/link";
import { experience, site } from "@/lib/site";
import s from "./Home.module.css";

const groups = [
  {
    title: "At C1X",
    work: [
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
    ],
  },
  {
    title: "My projects",
    work: [
      [
        "parergon",
        "Parergon",
        "An SDK that turns AI answers into charts, tables and forms people can use. React and Angular, in public alpha.",
      ],
      [
        "cognitive-substrate",
        "Cognitive Substrate",
        "Memory for AI agents that can replay why a decision was made.",
      ],
      [
        "agora",
        "AGORA",
        "A matching engine lab, tested by killing it mid-write.",
      ],
      [
        "loams",
        "Loams",
        "A Rust search engine for Qdrant and Elasticsearch clients. I co-maintain it at Ostrium Labs.",
      ],
    ],
  },
  {
    title: "Research",
    work: [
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
    ],
  },
];

export function Home() {
  return (
    <div className={`wrap ${s.page}`} data-surface="paper">
      <section id="top" className={s.intro}>
        <h1>I’m Keshav, a backend engineer in India.</h1>
        <p>
          I build backends that have to be right, and run experiments that are
          allowed to be wrong.
        </p>
      </section>

      <div id="work" className={s.lists}>
        {groups.map(({ title, work }) => (
          <section key={title} className={s.list}>
            <h2>{title}</h2>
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
          </section>
        ))}
        <section className={s.list}>
          <h2>Experience</h2>
          <ul>
            {experience.map((job) => (
              <li key={job.role} className={s.job}>
                <b>{job.role}</b>
                <span>
                  {job.org}, {job.when.replace("Ongoing", "ongoing")}
                </span>
              </li>
            ))}
          </ul>
          <p className={s.links}>
            <Link href="/resume/">Résumé</Link>
            <a href={site.linkedin}>LinkedIn</a>
          </p>
        </section>
      </div>
    </div>
  );
}
