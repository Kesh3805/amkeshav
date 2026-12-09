import Link from "next/link";
import { ToneMark } from "@/components/figures/Status";
import { artFor } from "@/lib/art";
import type { WorkEntry, WritingEntry } from "@/lib/content";
import s from "./Index.module.css";

/*
  The site's two lists, shared by the homepage and the index pages: projects as a large editorial index (name,
  what it is, where it stands) and essays as titles with their date and length.
*/

const kindWord = { professional: "Production", independent: "Independent", "open-source": "Open source", research: "Research" } as const;
const month = (d: Date) => d.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

export function WorkIndex({ rows, label }: { rows: WorkEntry[]; label: string }) {
  return (
    <ul className={s.index} aria-label={label}>
      {rows.map((w) => (
        <li key={w.slug} className={s.row}>
          <Link href={`/work/${w.slug}/`} className={s.rowLink} data-art={artFor(w.slug) ?? undefined}>
            <span className={s.rowName}>{w.short}</span>
            <span className={s.rowSummary}>{w.summary}</span>
            <span className={s.rowMeta}>
              <span className={s.rowKind}>{w.org && w.kind !== "professional" ? `${kindWord[w.kind]}, ${w.org}` : kindWord[w.kind]}</span>
              <ToneMark tone={w.status.tone} label={w.status.label} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function IndexGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className={s.group}>
      <h2 className={s.sub}>{title}</h2>
      {children}
    </div>
  );
}

export function EssayIndex({ posts, ruled = false, brief = false }: { posts: WritingEntry[]; ruled?: boolean; brief?: boolean }) {
  return (
    <ol className={[s.essays, ruled && s.ruled, brief && s.brief].filter(Boolean).join(" ")}>
      {posts.map((w) => (
        <li key={w.slug}>
          <Link href={`/writing/${w.slug}/`} className={s.essay}>
            <span className={s.essayTitle}>{w.title}</span>
            {!brief && <span className={s.essayDesc}>{w.description}</span>}
            <span className={s.essayMeta}>
              <time dateTime={w.publishedAt.toISOString()}>{month(w.publishedAt)}</time>, {w.minutes} min
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

export const subClass = s.sub;
