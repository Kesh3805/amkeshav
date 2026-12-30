"use client";

import {
  defaultCatalog,
  ParergonProvider,
  registryFromCatalog,
  type Brand,
} from "@parergon/react";
import { insightSet } from "@parergon/react/extras";
import type { ReactNode } from "react";
import "@parergon/react/styles.css";
import "@parergon/react/extras.css";

const catalog = { ...defaultCatalog, ...insightSet };
export const registry = registryFromCatalog(catalog);

const brand: Brand = {
  name: "keshav",
  font: "var(--sans)",
  fontDisplay: "var(--display)",
  radius: "8px",
  light: {
    background: "#ffffff",
    text: "#141414",
    muted: "#6b6b6b",
    surface: "#ffffff",
    border: "#ececec",
    controlBorder: "#858585",
    accent: "#141414",
    accentContrast: "#ffffff",
    focus: "#141414",
    series: ["#2456e6", "#141414"],
  },
};

/** Parergon in this site's colours, for every live answer on it. */
export function Drawn({ children }: { children: ReactNode }) {
  return (
    <ParergonProvider registry={catalog} brand={brand} theme="light">
      {children}
    </ParergonProvider>
  );
}
