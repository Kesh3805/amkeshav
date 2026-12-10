"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/*
  The exhibition's lighting: an exhibit's plinth is lit while the exhibit is near the middle of the view and sits
  in shadow otherwise (Exhibit.module.css, "lighting"). Reduced motion leaves every plinth lit.
*/
export function Lights() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = Array.from(document.querySelectorAll<HTMLElement>("[data-exhibit]"));
    if (!items.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) e.target.removeAttribute("data-dim");
          else e.target.setAttribute("data-dim", "");
        }
      },
      { rootMargin: "-30% 0px -30% 0px" },
    );
    for (const el of items) io.observe(el);
    return () => {
      io.disconnect();
      for (const el of items) el.removeAttribute("data-dim");
    };
  }, [pathname]);
  return null;
}
