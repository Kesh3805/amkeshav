import type { ReactNode } from "react";
import s from "./kit.module.css";

/*
  An endless row that slides sideways and pauses under the pointer, with its ends faded out. After Motion
  Primitives' Infinite Slider and Progressive Blur (MIT), done in CSS so it costs no script. The second copy is
  hidden from screen readers; with reduced motion the row wraps and stands still.
*/
export function Marquee({ items, label, speed = 48 }: { items: ReactNode[]; label: string; speed?: number }) {
  return (
    <div className={s.marquee} style={{ "--speed": `${speed}s` } as React.CSSProperties}>
      <ul className={s.marqueeTrack} aria-label={label}>
        {items.map((it, i) => (
          <li key={i}>{it}</li>
        ))}
      </ul>
      <ul className={s.marqueeTrack} aria-hidden="true">
        {items.map((it, i) => (
          <li key={i}>{it}</li>
        ))}
      </ul>
    </div>
  );
}
