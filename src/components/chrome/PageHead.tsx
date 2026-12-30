import type { ReactNode } from "react";
import s from "./PageHead.module.css";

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
    <div
      className={s.band}
      data-surface="night"
      data-tall={tall ? "1" : undefined}
    >
      <header className={`wrap ${s.head}`}>
        <h1 className={s.title}>{title}</h1>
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
