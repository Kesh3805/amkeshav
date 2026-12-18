"use client";

import { useRef, type ReactNode } from "react";
import { DESKTOP_MOTION, gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import s from "./Home.module.css";

/*
  The selected work as a gallery you walk sideways. On wide screens with motion allowed the section pins and the
  row of panels travels left as you scroll down, each panel easing up to full size as it reaches the middle; a rail
  and a counter say where you are. Tabbing into a panel that is still off to the side scrolls the page to it.
  Phones, reduced motion and no-JS get the same panels as a plain column.
*/
export function WorkTrack({ head, count, children }: { head: ReactNode; count: number; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(DESKTOP_MOTION, () => {
        const section = root.current!;
        const track = section.querySelector<HTMLElement>("[data-track]")!;
        const panels = gsap.utils.toArray<HTMLElement>("[data-panel]", section);
        const bar = section.querySelector<HTMLElement>("[data-rail]");
        const now = section.querySelector<HTMLElement>("[data-now]");
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        section.dataset.track = "on";

        const move = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.7,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (bar) bar.style.transform = `scaleX(${self.progress})`;
              if (now) now.textContent = String(Math.min(count, Math.round(self.progress * (count - 1)) + 1)).padStart(2, "0");
            },
          },
        });

        // Each panel grows from 0.9 to full size as it travels into the middle of the screen.
        panels.forEach((p) => {
          gsap.fromTo(
            p.querySelector("[data-panel-body]"),
            { scale: 0.9, opacity: 0.55 },
            {
              scale: 1,
              opacity: 1,
              ease: "none",
              scrollTrigger: { trigger: p, containerAnimation: move, start: "left 100%", end: "left 35%", scrub: true },
            },
          );
        });

        // Keyboard: if focus lands in a panel that is off to the side, scroll the page so the track brings it in.
        const st = move.scrollTrigger!;
        const bring = (target: Element | null) => {
          const p = target?.closest<HTMLElement>("[data-panel]");
          if (!p || !section.contains(p)) return;
          const x = p.offsetLeft - (window.innerWidth - p.offsetWidth) / 2;
          const y = st.start + Math.max(0, Math.min(distance(), x));
          if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true });
          else window.scrollTo(0, y);
        };
        const onFocus = (e: FocusEvent) => bring(e.target as Element);
        section.addEventListener("focusin", onFocus);
        // Focus can land before the track is set up (the panels were still a column then) or before a refresh
        // moves where the pin starts; either way the focused panel would end up off to the side. Bring it in
        // again once the track is ready and after every refresh, for keyboard focus only (a link focused by a click
        // shouldn't pull the page back on a resize).
        const onRefresh = () => {
          const a = document.activeElement;
          if (a && a !== document.body && a.matches(":focus-visible")) bring(a);
        };
        ScrollTrigger.addEventListener("refresh", onRefresh);
        const first = requestAnimationFrame(onRefresh);

        return () => {
          cancelAnimationFrame(first);
          ScrollTrigger.removeEventListener("refresh", onRefresh);
          section.removeEventListener("focusin", onFocus);
          delete section.dataset.track;
        };
      });
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="work" className={s.work} aria-labelledby="work-title" data-surface="paper">
      <div className={s.workPin}>
        <div className={`wrap ${s.workHead}`}>
          {head}
          <div className={s.workMeter} aria-hidden="true">
            <span className={s.workCount}>
              <span data-now>01</span> / {String(count).padStart(2, "0")}
            </span>
            <span className={s.workRail}>
              <span data-rail className={s.workRailFill} />
            </span>
          </div>
        </div>
        <div className={s.workViewport}>
          <ol className={s.track} data-track>
            {children}
          </ol>
        </div>
      </div>
    </section>
  );
}
