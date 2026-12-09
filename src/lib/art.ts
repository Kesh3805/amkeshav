import fs from "node:fs";
import path from "node:path";

/*
  Each project's plate: a white-line etching on black in public/art/<slug>.jpg, one series drawn for the site.
  Resolved at build time, so a project without a plate simply has none.
*/

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function artFor(slug: string): string | null {
  return fs.existsSync(path.join(process.cwd(), "public", "art", `${slug}.jpg`)) ? `${base}/art/${slug}.jpg` : null;
}
