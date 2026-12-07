import Link from "next/link";
import { getWork, getWriting, type WorkEntry } from "@/lib/content";
import { site } from "@/lib/site";
import s from "./Home.module.css";

/*
  The homepage. The first screen is about the person: one sentence, set large, and how to reach him. The work
  follows as a plain list, his own systems first and the projects he is part of at C1X after them, then the writing.
  No metrics, no buttons, no motion.
*/

const kind = (w: WorkEntry) => (w.kind === "open-source" ? "Open source" : w.kind === "research" ? "Research" : "Independent");

function Row({ w, tag }: { w: WorkEntry; tag: string }) {
  return (
    <li>
      <Link href={`/work/${w.slug}/`}>
        <b>{w.short}</b>
        <span className={s.line}>{w.summary}</span>
        <span className={s.tag}>{tag}</span>
      </Link>
    </li>
  );
}

export function Home() {
  const work = [...getWork()].sort((a, b) => a.order - b.order);
  const own = work.filter((w) => w.kind !== "professional");
  const atWork = work.filter((w) => w.kind === "professional");
  const essays = getWriting();

  return (
    <>
      <section className={`wrap ${s.hero}`} aria-labelledby="home-title">
        <h1 id="home-title" className={s.statement}>
          I&apos;m a backend engineer at C1X. <span>On my own time I build research systems in Rust.</span>
        </h1>
        <p className={s.contact}>
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <a href={site.github}>GitHub</a>
          <a href={site.linkedin}>LinkedIn</a>
        </p>
      </section>

      <section id="work" className={`wrap ${s.section}`} aria-labelledby="work-title">
        <h2 id="work-title">Work</h2>
        <ul className={s.list}>
          {own.map((w) => (
            <Row key={w.slug} w={w} tag={kind(w)} />
          ))}
        </ul>
        <h3 className={s.sub}>At C1X</h3>
        <ul className={s.list} aria-label="At C1X">
          {atWork.map((w) => (
            <Row key={w.slug} w={w} tag={w.role.split(" — ")[0]} />
          ))}
        </ul>
      </section>

      <section id="writing" className={`wrap ${s.section}`} aria-labelledby="writing-title">
        <h2 id="writing-title">Writing</h2>
        <ul className={s.list}>
          {essays.map((w) => (
            <li key={w.slug}>
              <Link href={`/writing/${w.slug}/`}>
                <b>{w.title}</b>
                <span className={s.line}>{w.description}</span>
                <span className={s.tag}>{w.minutes} min</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
