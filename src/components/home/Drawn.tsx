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
  radius: "6px",
  light: {
    background: "#ffffff",
    text: "#210a10",
    muted: "#6a5559",
    surface: "#ffffff",
    border: "#e2dcdd",
    controlBorder: "#8d7a7e",
    accent: "#a3122f",
    accentContrast: "#ffffff",
    focus: "#a3122f",
    series: ["#a3122f", "#28407c"],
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
