import Link from "next/link";
import type { ReactNode } from "react";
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

/** A large exhibit: the object on its plinth, the label to its right. The drawing scrolls sideways on a phone. */
export function Exhibit({ w, no, children }: { w: WorkEntry; no: string; children: ReactNode }) {
  return (
    <article className={s.exhibit} data-exhibit>
      <div className={s.object}>
        <div className={s.plinth} tabIndex={0} role="group" aria-label={`Drawing: ${w.short}`}>
          <div className={s.drawing}>{children}</div>
        </div>
        <p className={s.scrollHint} aria-hidden="true">
          Swipe the drawing sideways to see all of it.
        </p>
      </div>
      <WallLabel w={w} no={no} />
    </article>
  );
}

/**
  Work whose object cannot be shown (private code, unreleased): a short plinth carries its one figure in vinyl,
  or its state where it published none, and the label hangs beneath.
*/
export function HungLabel({ w, no }: { w: WorkEntry; no: string }) {
  const figure = w.facts[0];
  return (
    <article className={s.hung} data-exhibit>
      <div className={s.block}>
        {figure ? (
          <p className={s.blockFigure}>
            <span className={s.blockValue}>{figure.value}</span>
            <span className={s.blockLabel}>{figure.label}</span>
          </p>
        ) : (
          // The state's first clause is the word on the plinth; any detail after it sits small beneath.
          <p className={s.blockFigure}>
            <span className={s.blockValue}>{w.status.label.split(/\s[·—]\s|,\s/)[0]}</span>
            {w.status.label.split(/\s[·—]\s|,\s/).length > 1 && (
              <span className={s.blockLabel}>{w.status.label.split(/\s[·—]\s|,\s/).slice(1).join(", ")}</span>
            )}
          </p>
        )}
      </div>
      <WallLabel w={w} no={no} figure={false} />
    </article>
  );
}
