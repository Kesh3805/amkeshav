"use client";

import { useRef } from "react";
import { useAnimeOnView } from "./anime";
import s from "./kit.module.css";

/*
  A headline whose letters rise into place one after another out of a clipped line, using anime.js splitText and
  stagger. The words are in the markup from the first render; the split is made only where motion is wanted, and
  the letters are hidden from screen readers in favour of the whole line.
*/
export function SplitHeadline({ lines, id, className = "" }: { lines: { text: string; className?: string }[]; id?: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useAnimeOnView(
    ref,
    ({ splitText, animate, stagger }, el) => {
      const split = splitText(el as HTMLElement, { chars: { wrap: "clip" }, accessible: true });
      (el as HTMLElement).dataset.split = "on";
      const a = animate(split.chars, {
        y: ["108%", "0%"],
        rotate: [8, 0],
        duration: 900,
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
