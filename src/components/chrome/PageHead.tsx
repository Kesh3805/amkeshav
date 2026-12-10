import type { ReactNode } from "react";
import s from "./PageHead.module.css";

/** A page's opening, set like the title wall of a room: the title in vinyl, the line under it, then the wall text. */
export function PageHead({ title, note, children }: { title: string; note?: string; children?: ReactNode }) {
  return (
    <header className={`wrap ${s.head}`}>
      <h1 className={s.title}>{title}</h1>
      {note && <p className={s.note}>{note}</p>}
      {children && <div className={s.intro}>{children}</div>}
    </header>
  );
}
