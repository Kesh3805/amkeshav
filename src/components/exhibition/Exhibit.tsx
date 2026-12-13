import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Glyph } from "@/components/figures/Status";
import type { WorkEntry } from "@/lib/content";
import { plainStack } from "@/lib/tools";
import s from "./Exhibit.module.css";

/*
  An object in the exhibition: the thing itself on a grey plinth, and its wall label beside it. A label always
  reads in the same order (number, title, lender and date, medium, part played, text) and the one figure that
  matters sits in a fixed place at its foot, so a visitor can compare objects across rooms.
*/

const lender: Record<WorkEntry["kind"], string> = {
  professional: "Built at C1X Inc. (jpteam)",
  "open-source": "Ostrium Labs, open source",
  research: "Ostrium Labs research",
  independent: "Independent",
};

export function lenderOf(w: WorkEntry) {
  if (w.kind === "research" && w.org && !/ostrium/i.test(w.org)) return w.org;
  return lender[w.kind];
}

export function WallLabel({ w, no, figure: showFigure = true }: { w: WorkEntry; no: string; figure?: boolean }) {
  const figure = w.facts[0];
  return (
    <div className={s.label}>
      <h3 className={s.title}>
        <Link href={`/work/${w.slug}/`} className={s.titleLink}>
          {w.short}
        </Link>
      </h3>
      <p className={s.lender}>
        <span className={s.no}>No. {no}</span>
        {lenderOf(w)}
        {w.period ? `, ${w.period}` : ""}
      </p>
      <p className={s.medium}>{plainStack(w.stack).slice(0, 4).join(", ")}</p>
      <p className={s.role}>{w.role}</p>
      <p className={s.text}>{w.summary}</p>
      {!showFigure ? null : figure ? (
        <p className={s.figure}>
          <span className={s.figureValue}>{figure.value}</span>
          <span className={s.figureLabel}>{figure.label}</span>
        </p>
      ) : (
        <p className={s.figure}>
          <span className={s.figureLabel}>{w.status.label}</span>
        </p>
      )}
    </div>
  );
}

/**
  A large exhibit: the object on its plinth, the label to its right. On a phone the drawing keeps a legible size;
  it pans past as the page scrolls (SiteMotion), or scrolls sideways under reduced motion.
*/
export function Exhibit({ w, no, children }: { w: WorkEntry; no: string; children: ReactNode }) {
  return (
    <article className={s.exhibit} data-exhibit>
      <div className={s.object}>
        <div className={s.plinth} tabIndex={0} role="group" aria-label={`Drawing: ${w.short}`} data-plinth>
          <div className={s.drawing} data-drawing>
            {children}
          </div>
        </div>
        <p className={s.scrollHint} aria-hidden="true">
          <span className={s.hintSwipe}>Swipe the drawing sideways to see all of it.</span>
          <span className={s.hintPan}>The drawing moves across as you scroll.</span>
        </p>
      </div>
      <WallLabel w={w} no={no} />
    </article>
  );
}

const toneShape = { built: "pos", partial: "half", negative: "neg" } as const;

/**
  A room's other works, the ones with no drawing to stand on a plinth (private code, unreleased): one ruled row
  each in the room's index, with the work's one figure, or its state where it published none, set at the end.
*/
export function IndexRow({ w, no, i }: { w: WorkEntry; no: string; i: number }) {
  const figure = w.facts[0];
  const [state, ...detail] = w.status.label.split(/\s[·—]\s|,\s/);
  return (
    <li className={s.row} data-reveal style={{ "--i": i } as CSSProperties}>
      <p className={s.rowNo}>No. {no}</p>
      <div className={s.rowMain}>
        <h3 className={s.rowTitle}>
          <Link href={`/work/${w.slug}/`} className={s.rowLink}>
            {w.short}
          </Link>
        </h3>
        <p className={s.rowLender}>
          {lenderOf(w)}
          {w.period ? `, ${w.period}` : ""}. <span className={s.rowMedium}>{plainStack(w.stack).slice(0, 4).join(", ")}</span>
        </p>
      </div>
      <div className={s.rowText}>
        <p>{w.summary}</p>
        <p className={s.rowRole}>{w.role}</p>
      </div>
      <p className={s.rowFigure}>
        {figure ? (
          <>
            <span className={s.rowValue}>{figure.value}</span>
            <span className={s.rowCaption}>{figure.label}</span>
          </>
        ) : (
          <>
            <span className={s.rowState}>
              <Glyph shape={toneShape[w.status.tone]} />
              {state}
            </span>
            {detail.length > 0 && <span className={s.rowCaption}>{detail.join(", ")}</span>}
          </>
        )}
      </p>
      <span className={s.rowArrow} aria-hidden="true">
        →
      </span>
    </li>
  );
}
