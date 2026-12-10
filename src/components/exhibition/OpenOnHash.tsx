"use client";

import { useEffect } from "react";

/** Opens the record a link points at (/research/#frontier-exp-009), on arrival and on every later jump. */
export function OpenOnHash() {
  useEffect(() => {
    const open = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (!id) return;
      const target = document.getElementById(id);
      const details = target?.querySelector("details");
      if (details && !details.open) {
        details.open = true;
        target?.scrollIntoView();
      }
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);
  return null;
}
