"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/*
  The site's one motion idea: a figure opens like an unfolding technical drawing as it scrolls into view.
  Comparison lines extend from their origin and labels settle into place (globals.css, "the unfolding figure").

  Rules that keep it honest:
  - Every value is in the markup from the first render; motion never hides text.
  - A figure on screen at load is left finished, so the first screen's evidence is there at once.
  - Reduced motion and no-JS get the finished drawing, always.
*/
export function Unfold() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const below = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.9;
    const figures = [...document.querySelectorAll<HTMLElement>("[data-unfold]")].filter(
      // React writes a bare data-unfold as "true"; only figures not yet handled are prepared.
      (el) => el.dataset.unfold !== "pending" && el.dataset.unfold !== "in" && below(el),
    );
    figures.forEach((el) => (el.dataset.unfold = "pending"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.unfold = "in";
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -18% 0px" },
    );
    figures.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      // Leave nothing half-drawn: an unopened figure goes back to its finished, unprepared state.
      figures.forEach((el) => el.dataset.unfold === "pending" && (el.dataset.unfold = ""));
    };
  }, [pathname]);

  return null;
}
