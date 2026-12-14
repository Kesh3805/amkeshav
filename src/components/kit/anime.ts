"use client";

import { useEffect, type RefObject } from "react";
import { motionOK } from "./useMotionOK";

/*
  Runs an anime.js entrance once, the first time an element comes into view, and only where motion is wanted.
  anime.js is loaded on demand, so a page that never scrolls to a figure never downloads it.
*/
export type Anime = typeof import("animejs");

export function useAnimeOnView(
  ref: RefObject<Element | null>,
  run: (anime: Anime, el: Element) => (() => void) | void,
  { margin = "0px 0px -12% 0px", immediate = false } = {},
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !motionOK()) return;
    let cleanup: (() => void) | void;
    let cancelled = false;
    const go = () =>
      import("animejs").then((anime) => {
        if (!cancelled) cleanup = run(anime, el);
      });
    if (immediate) {
      go();
      return () => {
        cancelled = true;
        cleanup?.();
      };
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          go();
        }
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      cleanup?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
