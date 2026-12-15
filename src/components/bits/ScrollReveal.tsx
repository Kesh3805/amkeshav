"use client";

import { useRef, type ElementType } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import s from "./bits.module.css";

/*
  A paragraph that lights word by word as it is scrolled through, after React Bits' ScrollReveal. The words are in
  the markup at full strength; only with motion allowed are they dimmed first and brought up by the scroll, so
  scripts off or reduced motion read the finished text.
*/
export function ScrollReveal({ text, as: Tag = "p", className = "" }: { text: string; as?: ElementType; className?: string }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const el = ref.current!;
        const words = el.querySelectorAll<HTMLElement>("[data-w]");
        // Grey to ink rather than faint to solid, so every word passes AA contrast at every point of the scrub.
        const from = getComputedStyle(document.documentElement).getPropertyValue("--muted").trim() || "#626268";
        const to = getComputedStyle(el).color;
        gsap.fromTo(
          words,
          { color: from, filter: "blur(2px)" },
          {
            color: to,
            filter: "blur(0px)",
            ease: "none",
            stagger: 0.06,
            scrollTrigger: { trigger: ref.current, start: "top 82%", end: "bottom 45%", scrub: 0.6 },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={`${s.reveal} ${className}`}>
      {text.split(" ").map((w, i) => (
        <span key={i} data-w className={s.word}>
          {w}{" "}
        </span>
      ))}
    </Tag>
  );
}
