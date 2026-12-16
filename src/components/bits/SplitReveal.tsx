"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, MOTION_OK, SplitText, useGSAP } from "@/lib/gsap";

/*
  A heading whose characters rise out of a mask, line by line, after React Bits' SplitText, built on GSAP's own
  SplitText. The heading is complete in the markup; the split happens only where motion is allowed, and GSAP keeps
  the whole text readable to screen readers (aria-label on the heading, the pieces hidden).
*/
export function SplitReveal({
  as: Tag = "h1",
  children,
  className = "",
  id,
  delay = 0.15,
  onScroll = false,
}: {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  id?: string;
  delay?: number;
  /** Wait until the heading scrolls into view, instead of playing on load. */
  onScroll?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const el = ref.current!;
        let split: SplitText | undefined;
        document.fonts.ready.then(() => {
          if (!el.isConnected) return;
          split = SplitText.create(el, { type: "lines,words,chars", mask: "lines", linesClass: "split-line" });
          gsap.from(split.chars, {
            yPercent: 110,
            rotate: 4,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.018,
            delay,
            scrollTrigger: onScroll ? { trigger: el, start: "top 85%", once: true } : undefined,
          });
        });
        return () => split?.revert();
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} id={id} className={className}>
      {children}
    </Tag>
  );
}
