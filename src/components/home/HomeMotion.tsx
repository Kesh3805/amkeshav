"use client";

import { useEffect } from "react";

/*
  The homepage's navigation state: the header link for the section in view takes the accent mark. The site's
  one motion idea, the unfolding figure, lives in components/figures/Unfold.tsx and runs on every page.
*/
export function HomeMotion() {
  useEffect(() => {
    const links = new Map([...document.querySelectorAll<HTMLAnchorElement>("[data-nav]")].map((a) => [a.dataset.nav!, a]));
    const state = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const a = links.get(e.target.id);
          if (!a) continue;
          if (e.isIntersecting) a.setAttribute("data-current", "");
          else a.removeAttribute("data-current");
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const id of ["work", "research", "writing"]) {
      const el = document.getElementById(id);
      if (el) state.observe(el);
    }
    return () => state.disconnect();
  }, []);

  return null;
}
