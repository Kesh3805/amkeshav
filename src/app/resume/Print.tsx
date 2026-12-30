"use client";
export function Print() {
  return <button onClick={() => window.print()}>Print or save as PDF</button>;
}
