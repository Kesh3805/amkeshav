import Link from "next/link";
import type { CSSProperties } from "react";
import { Glyph } from "@/components/figures/Status";
import { experimentAnchor, type getPrograms } from "@/lib/content";
import type { Verdict } from "@/lib/schema";
import s from "./Specimens.module.css";

/*
  Every registered experiment, shown as a specimen in a row per program, all in one vocabulary: held, failed, open.
  "Open" covers results that were mixed or inconclusive, runs not yet made, and experiments superseded by a later
  one. Each specimen links to its full record on the research log, where the exact verdict is given.
*/

type Programs = ReturnType<typeof getPrograms>;
export type State = "held" | "failed" | "open";

export const stateOf = (v: Verdict): State =>
  v === "pass" || v === "supported" ? "held" : v === "fail" || v === "refuted" ? "failed" : "open";

const glyph = { held: "pos", failed: "neg", open: "open" } as const;

export function tallyOf(programs: Programs) {
  const all = programs.flatMap((p) => p.experiments.map((e) => stateOf(e.verdict)));
  return {
    total: all.length,
    held: all.filter((x) => x === "held").length,
    failed: all.filter((x) => x === "failed").length,
    open: all.filter((x) => x === "open").length,
  };
}

export function Specimens({ programs }: { programs: Programs }) {
  return (
    <div className={s.wrap}>
      <ul className={s.key} aria-label="Key">
        {(["held", "failed", "open"] as const).map((k) => (
          <li key={k} data-state={k}>
            <Glyph shape={glyph[k]} />
            {k === "held" ? "Held" : k === "failed" ? "Failed" : "Open"}
          </li>
        ))}
      </ul>
      {programs.map((p) => (
        <div key={p.slug} className={s.program}>
          <p className={s.programName}>
            <Link href={`/work/${p.slug}/`} className="link">
              {p.title}
            </Link>
          </p>
          <ol className={s.row} aria-label={`${p.title} experiments`}>
            {p.experiments.map((e, i) => {
              const st = stateOf(e.verdict);
              return (
                <li key={e.id} data-reveal style={{ "--i": i % 8 } as CSSProperties}>
                  <Link href={`/research/#${experimentAnchor(p.slug, e.id)}`} className={s.specimen} data-state={st}>
                    <Glyph shape={glyph[st]} />
                    <span className={s.id}>{e.id}</span>
                    <span className={s.title}>{e.title}</span>
                    <span className="sr-only">: {st}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </div>
  );
}
