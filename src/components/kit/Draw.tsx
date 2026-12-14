"use client";

import { useRef, type ReactNode } from "react";
import { useAnimeOnView } from "./anime";

/*
  Plots a drawing as it comes into view, with anime.js: every path, line and circle marked data-draw is drawn
  along its length (createDrawable), and every element marked data-pop scales up, both in document order with a
  stagger. data-grow="x" bars grow from their left edge. The finished drawing is the markup.
*/
export function Draw({ children, className, label }: { children: ReactNode; className?: string; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useAnimeOnView(ref, ({ animate, svg, stagger, createTimeline }, el) => {
    const tl = createTimeline({ defaults: { ease: "out(3)" } });
    const lines = el.querySelectorAll("[data-draw]");
    const pops = el.querySelectorAll("[data-pop]");
    const grows = el.querySelectorAll("[data-grow]");
    if (lines.length)
      tl.add(svg.createDrawable(lines as NodeListOf<SVGGeometryElement>), { draw: ["0 0", "0 1"], duration: 1100, delay: stagger(60) }, 0);
    if (pops.length) tl.add(pops, { scale: [0, 1], opacity: [0, 1], duration: 700, delay: stagger(40) }, 160);
    if (grows.length)
      tl.add(grows, { scaleX: [0, 1], duration: 1300, delay: stagger(180), ease: "out(4)" }, 0);
    void animate;
    return () => tl.revert();
  });
  return (
    <div ref={ref} className={className} role={label ? "img" : undefined} aria-label={label}>
      {children}
    </div>
  );
}
