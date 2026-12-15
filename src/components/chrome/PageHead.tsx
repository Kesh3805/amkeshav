import type { ReactNode } from "react";
import { SplitReveal } from "@/components/bits/SplitReveal";
import { Field } from "@/components/webgl/Field";
import s from "./PageHead.module.css";

/* A page's opening: the contour field as a night band, the title rising out of it, then the line and wall text. */
export function PageHead({ title, note, children }: { title: string; note?: string; children?: ReactNode }) {
  return (
    <div className={s.band} data-surface="night">
      <Field variant="band" />
      <header className={`wrap ${s.head}`}>
        <SplitReveal className={s.title}>{title}</SplitReveal>
        {note && <p className={s.note}>{note}</p>}
        {children && <div className={s.intro}>{children}</div>}
      </header>
    </div>
  );
}
