"use client";

import { useEffect, type ReactNode } from "react";
import s from "./template.module.css";

/*
  Every page change after the first: a night curtain with the field's hot seam along its edge lifts off the new
  page, so the jump between rooms reads as one move. The first page load (and a page without JS) never sees it,
  and with reduced motion the curtain isn't drawn at all. The page itself is never hidden or held back.
*/
let arrived = false;

export default function Template({ children }: { children: ReactNode }) {
  const enter = arrived;
  useEffect(() => {
    arrived = true;
  }, []);
  return (
    <>
      {children}
      {enter ? <span className={s.curtain} aria-hidden="true" /> : null}
    </>
  );
}
