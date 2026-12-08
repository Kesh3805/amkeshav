import type { Metadata } from "next";
import { PageHead } from "@/components/chrome/PageHead";
import { EssayIndex } from "@/components/home/Index";
import { getWriting } from "@/lib/content";

export const metadata: Metadata = {
  title: "Writing",
  description: "Incident write-ups and design notes on read models, queues, durable streams, integrations and retrieval.",
};

export default function WritingPage() {
  // The two incident write-ups that show the most of the work lead; the rest follow by date.
  const lead = ["gst-returns-read-model", "redis-bullmq-namespace-bug"];
  const all = getWriting();
  const posts = [...lead.map((slug) => all.find((p) => p.slug === slug)).filter((p) => !!p), ...all.filter((p) => !lead.includes(p.slug))];
  return (
    <>
      <PageHead title="Writing" note={`${posts.length} essays`}>
        <p>Incident write-ups and design notes, mostly about things that looked fine and weren&apos;t.</p>
        <p>Code in these posts is written for the post and simplified. None of it is an employer&apos;s source.</p>
      </PageHead>
      <div className="wrap">
        <EssayIndex posts={posts} ruled />
      </div>
    </>
  );
}
