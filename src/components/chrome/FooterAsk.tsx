"use client";

import { usePathname } from "next/navigation";

/* The footer's ask, left out on the pages that end in their own contact wall (the homepage and About), where the
   page above has just asked the same thing. Each page is rendered at build time with its own path, so the
   exported HTML already has the right line. */
const walls = new Set(["/", "/about", "/about/"]);

export function FooterAsk() {
  const pathname = usePathname();
  if (walls.has(pathname)) return null;
  return <span>For a system that has to be right, or an experiment worth running: </span>;
}
