import type { ReactNode } from "react";
import { SplitReveal } from "@/components/bits/SplitReveal";
import { Field } from "@/components/webgl/Field";
import s from "./PageHead.module.css";

/* A page's opening: the contour field as a night band, the title rising out of it, then the line and wall text.
   The field's hot contour runs along the intro's top rule, so it reads as the head's own rule. */
export function PageHead({
  title,
  note,
  children,
  tall = false,
}: {
  title: string;
  note?: string;
  children?: ReactNode;
  /** Fill most of the screen and run straight into the footer, for a page that is only its head (the 404). */
  tall?: boolean;
}) {
  return (
    <div className={s.band} data-surface="night" data-tall={tall ? "1" : undefined}>
      <Field variant="band" seamTo="[data-seam]" />
      <header className={`wrap ${s.head}`}>
        <SplitReveal className={s.title}>{title}</SplitReveal>
        {note && <p className={s.note}>{note}</p>}
        {children && (
          <div className={s.intro} data-seam>
            {children}
          </div>
        )}
      </header>
    </div>
  );
}
