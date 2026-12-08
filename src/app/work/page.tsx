import type { Metadata } from "next";
import { PageHead } from "@/components/chrome/PageHead";
import { IndexGroup, WorkIndex } from "@/components/home/Index";
import { getWork } from "@/lib/content";

export const metadata: Metadata = {
  title: "Work",
  description: "Production systems, independent projects, open source and research — each with what Keshav actually did.",
};

const groups = [
  { kind: "professional", caption: "Production work at jpteam / C1X Inc" },
  { kind: "open-source", caption: "Open source at Ostrium Labs" },
  { kind: "research", caption: "Research programs, each with registered experiments" },
  { kind: "independent", caption: "Independent, on my own time" },
] as const;

export default function WorkPage() {
  const work = getWork();
  const filled = groups.map((g) => ({ ...g, rows: work.filter((w) => w.kind === g.kind) })).filter((g) => g.rows.length);
  return (
    <>
      <PageHead title="Work" note={`${work.length} projects`}>
        <p>Production systems at jpteam / C1X, open source at Ostrium Labs, and projects of my own.</p>
        <p>
          Every entry says what I did and what I didn&apos;t. Where something isn&apos;t finished, the page says how far it
          got.
        </p>
      </PageHead>
      <div className="wrap">
        {filled.map((g) => (
          <IndexGroup key={g.kind} title={g.caption}>
            <WorkIndex rows={g.rows} label={g.caption} />
          </IndexGroup>
        ))}
      </div>
    </>
  );
}
