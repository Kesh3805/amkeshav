import type { ReactNode } from "react";
import s from "./PageHead.module.css";

/** A page's opening: one line of metadata, the title at display size, then the intro. */
export function PageHead({ title, note, children }: { title: string; note?: string; children?: ReactNode }) {
  return (
    <header className={`wrap ${s.head}`}>
      {note && <p className={s.note}>{note}</p>}
      <h1 className={s.title} data-field="name">
        {title}
      </h1>
      {children && <div className={s.intro}>{children}</div>}
    </header>
  );
}
