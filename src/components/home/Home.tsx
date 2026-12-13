import Link from "next/link";
import { Fragment, type CSSProperties } from "react";
import { Exhibit, IndexRow, WallLabel } from "@/components/exhibition/Exhibit";
import { FloorPlan, type Room } from "@/components/exhibition/FloorPlan";
import { Lights } from "@/components/exhibition/Lights";
import { Specimens, tallyOf } from "@/components/exhibition/Specimens";
import { plates } from "@/components/plates/Plates";
import { getPrograms, getWork, type WorkEntry } from "@/lib/content";
import { roomsOf } from "@/lib/rooms";
import { site } from "@/lib/site";
import { GstRuler } from "./GstRuler";
import s from "./Home.module.css";

/*
  The homepage is the exhibition. A green entrance wall carries the show's title and its floor plan, which is the
  navigation. Four rooms follow in the order the plan draws them: production work, open source, research,
  independent work. Every project is an object with a wall label; the ones whose evidence can be drawn stand on
  a plinth with that drawing. The research room ends with every registered experiment as a specimen. The footer
  is the exit wall.
*/

const title = ["Has", "to", "be", "right.", "Allowed", "to", "be", "wrong."];

export function Home() {
  const work = getWork();
  const programs = getPrograms();
  const tally = tallyOf(programs);
  const byRoom = roomsOf(work);
  const plan: Room[] = byRoom.map((r) => ({ id: r.id, n: r.n, name: r.name, count: r.works.length }));

  const show = (w: WorkEntry, no: string) => {
    // The GST platform is the show's signature object: its ruler is built down as you scroll.
    if (w.slug === "gst-platform") {
      return (
        <div key={w.slug} className={s.signature}>
          <GstRuler />
          <div className={s.coda}>
            <div className={s.codaNote}>
              <p className={s.codaTitle}>What it cost</p>
              <p>
                A contract. Every writer that changes return state must emit the event, and freshness is a short
                bounded window rather than a guarantee.
              </p>
            </div>
            <WallLabel w={w} no={no} />
          </div>
        </div>
      );
    }
    const Plate = w.plate ? plates[w.plate] : null;
    return Plate ? (
      <Exhibit key={w.slug} w={w} no={no}>
        <Plate />
      </Exhibit>
    ) : null;
  };

  return (
    <>
      <section id="entrance" className={s.entrance} aria-labelledby="show-title">
        <div className={`wrap ${s.entranceInner}`}>
          <div className={s.titleBlock}>
            <h1 id="show-title" className={s.show}>
              {title.map((word, i) => (
                <Fragment key={i}>
                  <span className={s.word}>
                    <span className={s.wordInner} style={{ "--i": i } as CSSProperties}>
                      {word}
                    </span>
                  </span>
                  {i < title.length - 1 ? (i === title.length - 2 ? "\u00a0" : " ") : ""}
                </Fragment>
              ))}
            </h1>
            <p className={s.credit}>Backends, open source and experiments by Keshav, 2024 to now</p>
          </div>
          <div className={s.statementBlock}>
            <p className={s.statement}>
              By day I build backend systems that have to be right: GST filing for accounting firms, multi-tenant
              commerce, a conversational AI gateway. On my own time I run experiments that are allowed to be wrong,
              and keep the ones that failed. It is one habit: write down what should happen, then check.
            </p>
          </div>
          <div className={s.planBlock}>
            <FloorPlan rooms={plan} />
          </div>
          <div className={s.plaque}>
            <a href={`mailto:${site.email}`} className={s.plaqueLink}>
              Write to Keshav
            </a>
            <p className={s.plaqueNote}>
              For a system that has to be right, or an experiment worth running. Or on{" "}
              <a href={site.github} className={s.onBlue}>
                GitHub
              </a>{" "}
              and{" "}
              <a href={site.linkedin} className={s.onBlue}>
                LinkedIn
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      <Lights />

      {byRoom.map((room) => {
        const shown = room.works.filter((w) => w.plate);
        const hung = room.works.filter((w) => !w.plate);
        const no = (w: WorkEntry) => `${room.n}.${room.works.indexOf(w) + 1}`;
        return (
          <section key={room.id} id={room.id} data-room={room.name} className={s.room} aria-labelledby={`${room.id}-title`}>
            <div className="wrap">
              <header className={s.roomHead}>
                <p className={s.roomNo} aria-hidden="true" data-widen="125">
                  {room.n}
                </p>
                <h2 id={`${room.id}-title`} className={s.roomName} tabIndex={-1}>
                  {room.name}
                </h2>
                <p className={s.roomText}>{room.text}</p>
              </header>

              {shown.length > 0 && <div className={s.objects}>{shown.map((w) => show(w, no(w)))}</div>}

              {hung.length > 0 && (
                <div className={s.index}>
                  <p className={s.indexTitle}>
                    {shown.length > 0 ? `Also in ${room.name.toLowerCase()}` : `In ${room.name.toLowerCase()}`}
                  </p>
                  <ol className={s.indexList} aria-label={`${room.name}: more works`}>
                    {hung.map((w, i) => (
                      <IndexRow key={w.slug} w={w} no={no(w)} i={i} />
                    ))}
                  </ol>
                </div>
              )}

              {room.id === "research" && (
                <div className={s.specimens}>
                  <h3 className={s.specimensTitle}>Every registered experiment</h3>
                  <p className={s.specimensText}>
                    {tally.total} experiments, each registered before it ran. {tally.held} held, {tally.failed} failed,{" "}
                    {tally.open} are still open. Each one opens to its record on the{" "}
                    <Link href="/research/" className="link">
                      research log
                    </Link>
                    .
                  </p>
                  <Specimens programs={programs} />
                </div>
              )}
            </div>
          </section>
        );
      })}
    </>
  );
}
