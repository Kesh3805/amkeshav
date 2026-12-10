import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { cache } from "react";
import {
  exp009NomogramSchema,
  programSchema,
  workSchema,
  writingSchema,
  type Exp009Nomogram,
  type Program,
  type Work,
  type Writing,
} from "./schema";

const root = path.join(process.cwd(), "content");

function readDir(dir: string) {
  // A section with nothing published has no folder in git: read it as empty.
  if (!fs.existsSync(path.join(root, dir))) return [];
  return fs
    .readdirSync(path.join(root, dir))
    .filter((f) => /\.mdx?$/.test(f))
    .map((f) => {
      const raw = fs.readFileSync(path.join(root, dir, f), "utf8");
      const { data, content } = matter(raw);
      return { file: `${dir}/${f}`, data, body: content };
    });
}

function parse<T>(schema: { safeParse: (v: unknown) => { success: boolean; data?: T; error?: unknown } }, file: string, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(`Invalid frontmatter in content/${file}: ${String(result.error)}`);
  }
  return result.data as T;
}

export type WorkEntry = Work & { body: string };
export type WritingEntry = Writing & { body: string; minutes: number };

export const getWork = cache((): WorkEntry[] =>
  readDir("work")
    .map(({ file, data, body }) => ({ ...parse<Work>(workSchema, file, data), body }))
    .sort((a, b) => a.order - b.order),
);

export const getWorkBySlug = (slug: string) => getWork().find((w) => w.slug === slug);

export const getWriting = cache((): WritingEntry[] =>
  readDir("writing")
    .map(({ file, data, body }) => ({
      ...parse<Writing>(writingSchema, file, data),
      body,
      minutes: Math.max(1, Math.round(body.split(/\s+/).length / 230)),
    }))
    .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime() || a.title.localeCompare(b.title)),
);

export const getWritingBySlug = (slug: string) => getWriting().find((w) => w.slug === slug);

export const getPrograms = cache((): Program[] =>
  fs
    .readdirSync(path.join(root, "research"))
    .filter((f) => f.endsWith(".json"))
    .map((f) =>
      parse<Program>(programSchema, `research/${f}`, JSON.parse(fs.readFileSync(path.join(root, "research", f), "utf8"))),
    )
    .sort((a, b) => a.order - b.order),
);

/** The research page's anchor for one experiment, e.g. /research/#frontier-exp-009. */
export const experimentAnchor = (programSlug: string, id: string) =>
  `${programSlug}-${id.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;

export const getExperiment = (programSlug: string, id: string) =>
  getPrograms()
    .find((p) => p.slug === programSlug)
    ?.experiments.find((e) => e.id === id);

/** Per-candidate data behind the exp-009 nomogram. Lives in research/data/ so getPrograms skips it. */
export const getExp009Nomogram = cache((): Exp009Nomogram => {
  const file = "research/data/frontier-exp009.json";
  return parse<Exp009Nomogram>(exp009NomogramSchema, file, JSON.parse(fs.readFileSync(path.join(root, file), "utf8")));
});
