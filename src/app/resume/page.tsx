import Link from "next/link";
import { experience, site } from "@/lib/site";
import { Print } from "./Print";
import s from "./resume.module.css";

export const metadata = {
  title: "Résumé",
  description: "Keshav’s experience in backend engineering, developer tools and AI infrastructure.",
};
export default function Resume() {
  return (
    <article className={s.page} data-surface="paper">
      <Print />
      <h1>Keshav</h1>
      <p>Software engineer · Backend systems and AI infrastructure · India</p>
      <div className={s.links}>
        <a href={`mailto:${site.email}`}>{site.email}</a>
        <a href={site.github}>github.com/Kesh3805</a>
        <a href={site.linkedin}>LinkedIn</a>
        <a href={site.url}>amkeshav.me</a>
      </div>
      <h2>Experience</h2>
      {experience.map((job) => (
        <h3 key={job.role}>
          {job.role} · {job.org}
          <span>{job.when}</span>
        </h3>
      ))}
      <h2>Production engineering at C1X</h2>
      <h3>
        <Link href="/work/gst-platform/">GST compliance platform</Link>
      </h3>
      <ul>
        <li>
          Reduced return-status query time from over 3,000 ms to under 15 ms at peak load by replacing per-read
          computation with a projection maintained by events.
        </li>
        <li>
          Consolidated 19 tenant filters into one scoping service. Built invoice reconciliation and guarded portal
          updates against duplicate submissions after timeouts.
        </li>
      </ul>
      <h3>
        <Link href="/work/questqr/">QR campaigns</Link>
      </h3>
      <p>
        Built the redemption path with atomic inventory updates, live campaign statistics over server-sent events
        and an ad redirect that requires no database reads.
      </p>
      <h2>Selected projects</h2>
      <h3>
        <Link href="/work/parergon/">Parergon</Link> · TypeScript, React, Angular
      </h3>
      <p>
        Designed and shipped an open-source SDK for interactive AI answers. Tested 72 answers across three models
        and fixed text loss in the renderer.
      </p>
      <h3>
        <Link href="/work/cognitive-substrate/">Cognitive Substrate</Link> · Rust, PostgreSQL
      </h3>
      <p>
        Built an agent memory store with revision history and deterministic replay. Both storage backends passed all
        60 governance benchmark scenarios.
      </p>
      <h3>
        <Link href="/work/agora/">AGORA</Link> · C++20
      </h3>
      <p>
        Built a simulated exchange that compares three optimized order books against a reference implementation and
        tests journal recovery after process kills.
      </p>
      <h2>Core skills</h2>
      <p>
        TypeScript, Rust, Python, C++, NestJS, PostgreSQL, MySQL, Redis, BullMQ, Elasticsearch, Docker, automated
        testing and observability.
      </p>
    </article>
  );
}
