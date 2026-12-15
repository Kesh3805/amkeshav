"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/*
  Smooth scroll with Lenis, driven by GSAP's ticker so ScrollTrigger and the page move on the same frame.
  Only where the reader hasn't asked for reduced motion; everyone else keeps the browser's own scroll.
  Anchor links (#work, #contact) glide to their target and land below the fixed header.
*/

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const header = () => document.querySelector<HTMLElement>("[data-header]")?.offsetHeight ?? 64;
    const lenis = new Lenis({
      lerp: 0.1,
      wheelMultiplier: 1,
      smoothWheel: true,
      anchors: { offset: -header() - 12 },
    });
    window.__lenis = lenis;
    document.documentElement.dataset.lenis = "on";

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // If the reader turns reduced motion on mid-visit, hand the page back to the browser.
    const off = () => mq.matches && lenis.destroy();
    mq.addEventListener("change", off);

    return () => {
      mq.removeEventListener("change", off);
      gsap.ticker.remove(tick);
      lenis.destroy();
      delete window.__lenis;
      delete document.documentElement.dataset.lenis;
    };
  }, []);

  // A new page starts at its top (or at its #hash), not where the last one was left.
  useEffect(() => {
    const lenis = window.__lenis;
    if (!lenis) return;
    if (window.location.hash) return;
    lenis.scrollTo(0, { immediate: true, force: true });
    lenis.resize();
  }, [pathname]);

  return null;
}
