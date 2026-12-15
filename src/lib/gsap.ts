"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
}

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/** Wide screens with a real pointer: where the pinned, scroll-driven chapters run. */
export const DESKTOP_MOTION = `${MOTION_OK} and (min-width: 901px)`;

export { gsap, ScrollTrigger, SplitText, useGSAP };
