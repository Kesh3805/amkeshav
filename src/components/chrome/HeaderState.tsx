"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/*
  Keeps the header legible on any surface: it reads the [data-surface] section under it (night, hot, paper) and
  takes that tone; it hands the name to the homepage's masthead while that is on screen; it fills in once the page
  has moved; and it slides away while you scroll down, coming back the
  moment you scroll up or reach the top. Keyboard focus inside it always brings it back.
*/
export function HeaderState() {
  const pathname = usePathname();

  useEffect(() => {
    const header = document.querySelector<HTMLElement>("[data-header]");
    if (!header) return;
    let lastY = window.scrollY;
    let raf = 0;

    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const h = header.offsetHeight;
      const probe = h / 2;
      let tone = "paper";
      for (const sec of document.querySelectorAll<HTMLElement>(
        "[data-surface]",
      )) {
        const r = sec.getBoundingClientRect();
        if (r.top <= probe && r.bottom > probe)
          tone = sec.dataset.surface || "paper";
      }
      header.dataset.tone = tone;
      // On the homepage the opening carries the name as its masthead; the header leaves its own name out until
      // that one has gone by, so the name is never set twice on one screen.
      const masthead = document.querySelector<HTMLElement>("[data-hero-name]");
      const mr = masthead?.getBoundingClientRect();
      header.dataset.name =
        masthead && mr && masthead.dataset.gone !== "1" && mr.bottom > h * 0.75
          ? "hero"
          : "";
      header.dataset.filled = y > 8 ? "1" : "";
      const down = y > lastY + 4;
      const up = y < lastY - 4;
      if (y < h * 2 || up || header.contains(document.activeElement))
        header.dataset.hidden = "";
      else if (down) header.dataset.hidden = "1";
      lastY = y;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    header.addEventListener("focusin", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      header.removeEventListener("focusin", onScroll);
    };
  }, [pathname]);

  return null;
}
