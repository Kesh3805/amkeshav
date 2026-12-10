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
  title: "Work",
  description: "Production systems, open source, research and independent projects: the exhibition checklist, with what Keshav did on each.",
};

/* The exhibition checklist: every object, room by room, with the same number it has on the walls. */
export default function WorkPage() {
  const work = getWork();
  const byRoom = roomsOf(work);
  return (
    <>
      <PageHead title="Work" note={`Checklist of the exhibition: ${work.length} works in ${byRoom.length} rooms`}>
        <p>Production systems at C1X Inc. (jpteam), open source with Ostrium Labs, two research programs, and projects of my own.</p>
        <p>Every entry says what I did and what I did not. Where something is not finished, its page says how far it got.</p>
      </PageHead>
      <div className="wrap">
        {byRoom.map((room) => (
          <section key={room.id} className={s.room} aria-labelledby={`list-${room.id}`}>
            <h2 id={`list-${room.id}`} className={s.roomName}>
              <span className={s.roomNo}>{room.n}</span> {room.name}
            </h2>
            <table className={s.table}>
              <caption className="sr-only">Room {room.n}, {room.name}</caption>
              <thead>
                <tr>
                  <th scope="col">No.</th>
                  <th scope="col">Work</th>
                  <th scope="col">Lender and date</th>
                  <th scope="col">Medium</th>
                  <th scope="col">State</th>
                </tr>
              </thead>
              <tbody>
                {room.works.map((w, j) => (
                  <tr key={w.slug}>
                    <td className={s.no}>
                      {room.n}.{j + 1}
                    </td>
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
