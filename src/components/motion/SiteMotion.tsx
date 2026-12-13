"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { gsap, MOTION_OK, ScrollTrigger } from "@/lib/gsap";

/*
  The site's motion, in one place, all of it tied to scroll and all of it optional:

  - [data-widen]: lettering that opens on Archivo's width axis as it comes into view (room numerals, the exit
    wall's ask). The CSS sets the finished width; motion only tweens --w towards it.
  - [data-reveal]: blocks that arrive once (index rows, specimens). Hidden only if they start below the fold,
    so nothing on the first screen ever waits for a script.
  - [data-exhibit] plinths: the drawing is plotted left to right as the plinth comes up. On a phone, where a
    drawing is wider than the screen, it pans past as you scroll instead of asking for a sideways swipe.

  Reduced motion and no-JS get every element in its finished state.
*/
export function SiteMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(MOTION_OK, () => {
      // Lettering that opens as it arrives.
      gsap.utils.toArray<HTMLElement>("[data-widen]").forEach((el) => {
        const to = Number(el.dataset.widen) || 125;
        gsap.fromTo(
          el,
          { "--w": 62 },
          {
            "--w": to,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "top 55%", scrub: 0.4 },
          },
        );
      });

      // Blocks that arrive once.
      const below = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.92;
      const reveals = gsap.utils.toArray<HTMLElement>("[data-reveal]").filter(below);
      reveals.forEach((el) => (el.dataset.reveal = "pending"));
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            (e.target as HTMLElement).dataset.reveal = "in";
            io.unobserve(e.target);
          }
        },
        { rootMargin: "0px 0px -12% 0px" },
      );
      reveals.forEach((el) => io.observe(el));

      return () => {
        io.disconnect();
        reveals.forEach((el) => (el.dataset.reveal = ""));
      };
    });

    // Drawings on wide screens: plotted across as the plinth rises into view.
    mm.add(`${MOTION_OK} and (min-width: 901px)`, () => {
      gsap.utils.toArray<HTMLElement>("[data-exhibit] [data-drawing]").forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: "inset(0% 100% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "power1.out",
            scrollTrigger: { trigger: el, start: "top 92%", end: "top 40%", scrub: 0.6 },
          },
        );
      });
    });

    // Drawings on phones: wider than the screen, so they travel past as the page scrolls.
    mm.add(`${MOTION_OK} and (max-width: 900px)`, () => {
      const plinths = gsap.utils.toArray<HTMLElement>("[data-exhibit] [data-plinth]");
      plinths.forEach((plinth) => {
        const drawing = plinth.querySelector<HTMLElement>("[data-drawing]");
        if (!drawing) return;
        plinth.dataset.pan = "";
        gsap.fromTo(
          drawing,
          { x: 0 },
          {
            x: () => Math.min(0, plinth.clientWidth - drawing.offsetWidth),
            ease: "none",
            scrollTrigger: {
              trigger: plinth,
              start: "top 80%",
              end: "bottom 30%",
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          },
        );
      });
      return () => plinths.forEach((p) => delete p.dataset.pan);
    });

    // Fonts change line heights, and so every trigger's position, once they arrive.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => mm.revert();
  }, [pathname]);

  return null;
}
