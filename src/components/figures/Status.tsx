import type { Verdict } from "@/lib/schema";
import s from "./figures.module.css";

/*
  Status as word and shape; colour is a third, optional channel. A held result is a filled disc, a broken one a
  cross, an unclear one a half disc, an unrun one a dashed ring, a superseded one a struck line. Negative
  results get the same weight and size as positive ones.
*/

type Shape = "pos" | "neg" | "half" | "open" | "struck";

const verdictShape: Record<Verdict, Shape> = {
  pass: "pos",
  supported: "pos",
  fail: "neg",
  refuted: "neg",
  mixed: "half",
  inconclusive: "half",
  "not-run": "open",
  superseded: "struck",
};

export const verdictWord: Record<Verdict, string> = {
  pass: "Pass",
  fail: "Fail",
  mixed: "Mixed",
  supported: "Supported",
  refuted: "Refuted",
  inconclusive: "Inconclusive",
  superseded: "Superseded",
  "not-run": "Not run",
};

const toneShape = { built: "pos", partial: "half", negative: "neg" } as const;

export function Glyph({ shape }: { shape: Shape }) {
  return (
    <svg className={s.glyph} data-shape={shape} viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      {shape === "pos" && <circle cx="6" cy="6" r="4.5" />}
      {shape === "neg" && <path d="M2.2 2.2 9.8 9.8 M9.8 2.2 2.2 9.8" />}
      {shape === "half" && (
        <>
          <circle cx="6" cy="6" r="4.2" className={s.ring} />
          <path d="M6 1.8 A4.2 4.2 0 0 1 6 10.2 Z" />
        </>
      )}
      {shape === "open" && <circle cx="6" cy="6" r="4.2" className={s.dashed} />}
      {shape === "struck" && <path d="M1.5 6 H10.5" />}
    </svg>
  );
}

export function VerdictMark({ verdict }: { verdict: Verdict }) {
  return (
    <span className={s.status} data-shape={verdictShape[verdict]}>
      <Glyph shape={verdictShape[verdict]} />
      {verdictWord[verdict]}
    </span>
  );
}

export function ToneMark({ tone, label }: { tone: keyof typeof toneShape; label: string }) {
  return (
    <span className={s.status} data-shape={toneShape[tone]}>
      <Glyph shape={toneShape[tone]} />
      {label}
    </span>
  );
}
