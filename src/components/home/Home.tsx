import Link from "next/link";
import type { CSSProperties } from "react";
import { getWork, getWriting, type WorkEntry } from "@/lib/content";
import { site } from "@/lib/site";
import { Contour } from "./Contour";
import s from "./Home.module.css";

const kind = (w: WorkEntry) => (w.kind === "open-source" ? "Open source" : w.kind === "research" ? "Research" : "Independent");

/**
 * A name whose letters roll over on hover, one after another. Each letter carries its own
 * replacement as a text shadow one line below, so there is one copy of the text and it wraps by word.
 */
function Roll({ text }: { text: string }) {
  let i = 0;
  return text.split(" ").map((word, w) => (
    <span key={w}>
      {w > 0 && " "}
      <span className={s.word}>
        {[...word].map((c) => (
          <span key={i} className={s.letter} style={{ "--i": i++ } as CSSProperties}>
            <span>{c}</span>
          </span>
        ))}
      </span>
    </span>
  ));
}

function Row({ n, href, name, line, tag }: { n: number; href: string; name: string; line: string; tag: string }) {
  return (
    <li className={s.row}>
      <Link href={href}>
        <span className={s.num} aria-hidden="true">
          {String(n).padStart(2, "0")}
        </span>
        <b>
          <Roll text={name} />
        </b>
        <span className={s.line}>{line}</span>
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
      <section className={s.hero} aria-labelledby="home-title">
        <Contour />
        <div className={`wrap ${s.intro}`}>
          <h1 id="home-title" className={s.name}>
            {[..."Keshav"].map((c, i) => (
              <span key={i} style={{ "--i": i } as CSSProperties}>
                {c}
              </span>
            ))}
            <span className={s.dot} aria-hidden="true">
              .
            </span>
          </h1>
          <div className={s.foot}>
            <p className={s.statement}>
              I&apos;m a backend engineer at C1X. On my own time I build research systems in Rust.
            </p>
            <div className={s.contact}>
              <a href={`mailto:${site.email}`}>Email</a>
              <a href={site.github}>GitHub</a>
              <a href={site.linkedin}>LinkedIn</a>
            </div>
          </div>
        </div>
      </section>

      <section id="work" className={`wrap ${s.section}`} aria-labelledby="work-title">
        <h2 id="work-title">Work</h2>
        <ul className={s.list}>
          {own.map((w, i) => (
            <Row key={w.slug} n={i + 1} href={`/work/${w.slug}/`} name={w.short} line={w.summary} tag={kind(w)} />
          ))}
        </ul>
        <h3 className={s.sub}>At C1X</h3>
        <ul className={s.list} aria-label="At C1X">
          {atWork.map((w, i) => (
            <Row
              key={w.slug}
              n={own.length + i + 1}
              href={`/work/${w.slug}/`}
              name={w.short}
              line={w.summary}
              tag={w.role.split(" — ")[0]}
            />
          ))}
        </ul>
      </section>

      <section id="writing" className={`wrap ${s.section}`} aria-labelledby="writing-title">
        <h2 id="writing-title">Writing</h2>
        <ul className={s.list}>
          {essays.map((w, i) => (
            <Row
              key={w.slug}
              n={i + 1}
              href={`/writing/${w.slug}/`}
              name={w.title}
              line={w.description}
              tag={`${w.minutes} min`}
            />
          ))}
        </ul>
      </section>
    </>
  );
}
