"use client";

import type { PointerEvent } from "react";
import s from "./Home.module.css";

const path = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/home`;

function moveLens(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const frame = event.currentTarget;
  const { left, top, width, height } = frame.getBoundingClientRect();
  frame.style.setProperty("--lens-x", `${(100 * (event.clientX - left)) / width}%`);
  frame.style.setProperty("--lens-y", `${(100 * (event.clientY - top)) / height}%`);
  frame.dataset.lens = "active";
}

export function FoldArt() {
  return (
    <div
      aria-hidden="true"
      className={s.art}
      onPointerMove={moveLens}
      onPointerLeave={(event) => delete event.currentTarget.dataset.lens}
    >
      {/* The static export uses explicit paths for GitHub Pages subpath builds. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${path}/fold.webp`} alt="" width={960} height={960} fetchPriority="high" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.dither} src={`${path}/fold-dither.webp`} alt="" width={960} height={960} />
    </div>
  );
}
