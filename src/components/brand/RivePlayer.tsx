"use client";

import { useRive, useStateMachineInput } from "@rive-app/react-canvas";
import type { ReactNode } from "react";

// Rive's inputs are live objects owned by the runtime; setting one outside render is how the state machine hears it.
function set(input: { value: unknown } | null, value: boolean) {
  if (input) input.value = value;
}

export function RivePlayer({ src, fallback }: { src: string; fallback: ReactNode }) {
  const still = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const { rive, RiveComponent } = useRive({ src, stateMachines: "Mark", autoplay: !still });
  const hover = useStateMachineInput(rive, "Mark", "hover");
  return (
    <span
      style={{ position: "relative", display: "inline-grid", placeItems: "center", width: "100%", height: "100%" }}
      onPointerEnter={() => set(hover, true)}
      onPointerLeave={() => set(hover, false)}
    >
      {!rive && fallback}
      <RiveComponent aria-hidden="true" style={{ position: "absolute", inset: 0 }} />
    </span>
  );
}
