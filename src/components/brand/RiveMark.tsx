"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";

/* The Rive runtime (WASM) only downloads when a .riv file exists and the mark is on screen. */
const Player = dynamic(() => import("./RivePlayer").then((m) => m.RivePlayer), { ssr: false });

export function RiveMark({ src, fallback }: { src: string; fallback: ReactNode }) {
  return <Player src={src} fallback={fallback} />;
}
