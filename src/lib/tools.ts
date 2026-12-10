/*
  Tool names as the site shows them: without version numbers ("PostgreSQL 16" reads as "PostgreSQL"). Versions
  stay in each project's front matter, where the case study's own text can cite them when they matter.
  Names whose number is part of the name (PBRT-v4) are left alone.
*/
export const plainTool = (name: string) => name.replace(/\s+v?\d+(\.\d+)*$/i, "");

/** A stack for display: versions dropped, duplicates (PostgreSQL 16 and PostgreSQL 17) merged. */
export const plainStack = (stack: string[]) => [...new Set(stack.map(plainTool))];
