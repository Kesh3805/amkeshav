import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/chrome/PageHead";
import { Maturity } from "@/components/mdx/Maturity";
import { Mdx } from "@/components/mdx/Mdx";
import { CostModel } from "@/components/figures/CostModel";
import { BeliefTrace, Exp009Figure, GstReadFigure, ReadPathDiagram } from "@/components/figures/Evidence";
import { ToneMark } from "@/components/figures/Status";
import { plates } from "@/components/plates/Plates";
import { artFor } from "@/lib/art";
import { getExp009Nomogram, getWork, getWorkBySlug } from "@/lib/content";
import s from "./case.module.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return getWork().map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const w = getWorkBySlug((await params).slug);
  return w ? { title: w.title, description: w.summary } : {};
}

const kind = { professional: "Production", independent: "Independent", "open-source": "Open source", research: "Research" } as const;
const kindPhrase = {
  professional: "Production work",
  independent: "An independent project",
  "open-source": "Open source",
  research: "A research program",
} as const;

export default async function CaseStudy({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const w = getWorkBySlug(slug);
  if (!w) notFound();
  const all = getWork();
  const i = all.findIndex((x) => x.slug === slug);
  const next = all[(i + 1) % all.length];
  const Plate = w.plate ? plates[w.plate] : null;
  const exp009 = getExp009Nomogram();
  const art = artFor(slug);
  // The three featured stories get the homepage's evidence figures; every other project keeps its drawing.
  const evidence = {
    "gst-platform": [<GstReadFigure key="a" />, <ReadPathDiagram key="b" />],
    "cognitive-substrate": [<BeliefTrace key="a" />],
    frontier: [
      <Exp009Figure key="a" modelled={exp009.savingModelled} measured={exp009.savingMeasured} ci={exp009.savingMeasuredCi} />,
      <CostModel key="b" fit={exp009.fit} measured={exp009.savingMeasured} />,
    ],
  }[slug];

  return (
    <article>
      <PageHead title={w.short} note={`${kindPhrase[w.kind]}${w.org ? ` at ${w.org}` : ""}${w.period ? `, ${w.period}` : ""}`}>
        <p>{w.summary}</p>
        <dl className={s.meta}>
          <div>
            <dt className="label">My part</dt>
            <dd>{w.role}</dd>
          </div>
          <div>
            <dt className="label">State</dt>
            <dd>
              <ToneMark tone={w.status.tone} label={w.status.label} />
            </dd>
          </div>
          {w.links.length > 0 && (
            <div>
              <dt className="label">Links</dt>
              <dd className={s.links}>
                {w.links.map((l) =>
                  l.href.startsWith("/") ? (
                    <Link key={l.href} href={l.href} className="link">
                      {l.label}
                    </Link>
                  ) : (
                    <a key={l.href} href={l.href} className="link">
                      {l.label}
                    </a>
                  ),
                )}
              </dd>
            </div>
          )}
          {w.links.length === 0 && w.kind === "professional" && (
            // Release ruling (b), 12 Nov 2026: say what evidence is public, rather than leave the reader to guess.
            <div>
              <dt className="label">Links</dt>
              <dd>None public — professional work{w.org ? ` at ${w.org}` : ""}</dd>
            </div>
          )}
        </dl>
      </PageHead>

      {art && (
        // The project's plate. The phosphor field draws it in dots first, then it resolves into the etching.
        <div className={`wrap ${s.art}`}>
          <div className={s.artScene} data-field="scene" data-src={art} aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, decorative */}
            <img src={art} alt="" decoding="async" />
          </div>
        </div>
      )}

      {evidence ? (
        <div className={`wrap ${s.evidence}`} data-count={evidence.length}>
          {evidence}
        </div>
      ) : (
        Plate && (
          <div className="wrap">
            <figure className={s.plateFigure}>
              <div className={s.plate}>
                <Plate />
              </div>
              <figcaption className={s.plateCap}>Drawn from the figures this project publishes; no screenshots.</figcaption>
            </figure>
          </div>
        )
      )}

      {w.facts.length > 0 && (
        <ul className={`wrap ${s.facts}`} aria-label="Key figures">
          {w.facts.map((f) => (
            <li key={f.label}>
              <span className={s.factValue}>{f.value}</span>
              <span className={s.factLabel}>{f.label}</span>
            </li>
          ))}
        </ul>
      )}

      <div className={`wrap ${s.body}`}>
        <aside className={s.aside}>
          <span className="label">Stack</span>
          <ul>
            {w.stack.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </aside>
        <div className={s.main}>
          <Mdx source={w.body} />
          <div className={s.maturity}>
            <Maturity stages={w.maturity} />
          </div>
          {w.deepDive && (
            <aside className={s.deepDive} aria-label="Experimental deep-dive">
              <span className="label">Deep-dive</span>
              <Link href={w.deepDive.href} className={s.deepDiveLink}>
                {w.deepDive.label}
              </Link>
              <p className={s.deepDiveNote}>{w.deepDive.note}</p>
            </aside>
          )}
        </div>
      </div>

      <nav className={`wrap ${s.next}`} aria-label="Next case study">
        <Link href={`/work/${next.slug}/`} className={s.nextLink}>
          <span className="label">Next: {kind[next.kind].toLowerCase()} work</span>
          <span className={s.nextTitle}>
            {next.short}
          </span>
          <span className={s.nextSummary}>{next.summary}</span>
        </Link>
        <Link href="/work/" className="link">
          All work
        </Link>
      </nav>
    </article>
  );
}
