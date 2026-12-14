"use client";

import { useRef } from "react";
import { useAnimeOnView } from "./anime";
import s from "./kit.module.css";

/*
  A headline whose letters rise and settle into place one after another, using anime.js splitText and
  stagger. The words are in the markup from the first render; the split is made only where motion is wanted, and
  the letters are hidden from screen readers in favour of the whole line.
*/
export function SplitHeadline({ lines, id, className = "" }: { lines: { text: string; className?: string }[]; id?: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useAnimeOnView(
    ref,
    ({ splitText, animate, stagger }, el) => {
      const split = splitText(el as HTMLElement, { chars: true, accessible: true });
      (el as HTMLElement).dataset.split = "on";
      const a = animate(split.chars, {
        y: ["0.45em", "0em"],
        rotate: [6, 0],
        opacity: [0, 1],
        duration: 800,
        ease: "out(4)",
        delay: stagger(26, { start: 120 }),
      });
      return () => {
        a.revert();
        split.revert();
      };
    },
    { immediate: true },
  );
  return (
    <h1 id={id} ref={ref} className={`${s.split} ${className}`}>
      {lines.map((l, i) => (
        <span key={i} className={`${s.splitLine} ${l.className ?? ""}`}>
          {l.text}
        </span>
      ))}
    </h1>
  );
}
