import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/chrome/PageHead";
import { lenderOf } from "@/components/exhibition/Exhibit";
import { ToneMark } from "@/components/figures/Status";
import { getWork } from "@/lib/content";
import { roomsOf } from "@/lib/rooms";
import { plainStack } from "@/lib/tools";
import s from "./checklist.module.css";

export const metadata: Metadata = {
  title: "Projects",
  description: "Explore Keshav’s production engineering, open source software and independent research.",
};

export default function WorkPage() {
  const work = getWork();
  const byRoom = roomsOf(work);
  return (
    <>
      <PageHead title="Projects" note={`${work.length} projects`}>
        <p>
          Production systems at C1X Inc. (jpteam), open source with Ostrium Labs, two research programs, and
          projects of my own.
        </p>
        <p>Each case study covers my role, the design decisions and the current status.</p>
      </PageHead>
      <div className="wrap">
        {byRoom.map((room) => (
          <section key={room.id} className={s.room} aria-labelledby={`list-${room.id}`}>
            <h2 id={`list-${room.id}`} className={s.roomName}>
              {room.name}
            </h2>
            <table className={s.table}>
              <caption className="sr-only">{room.name} projects</caption>
              <thead>
                <tr>
                  <th scope="col">Project</th>
                  <th scope="col">Organization and date</th>
                  <th scope="col">Stack</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {room.works.map((w) => (
                  <tr key={w.slug}>
                    <th scope="row" className={s.work}>
                      <Link href={`/work/${w.slug}/`} className={s.title}>
                        {w.short}
                      </Link>
                      <span className={s.summary}>{w.summary}</span>
                    </th>
                    <td>
                      {lenderOf(w)}
                      {w.period ? `, ${w.period}` : ""}
                    </td>
                    <td className={s.medium}>{plainStack(w.stack).slice(0, 4).join(", ")}</td>
                    <td>
                      <ToneMark tone={w.status.tone} label={w.status.label} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}
      </div>
    </>
  );
}
