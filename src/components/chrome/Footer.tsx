import Link from "next/link";
import { getWork } from "@/lib/content";
import { roomsOf } from "@/lib/rooms";
import { nav, site } from "@/lib/site";
import { CopyEmail } from "./CopyEmail";
import s from "./Footer.module.css";

/*
  The exit wall: painted green again, like the entrance. The one thing the site asks for is set large, with the
  address beside it to take away. Under it the wall works as a directory: the four rooms as the floor plan numbers
  them, the pages, and where else to find the work.
*/
export function Footer() {
  const rooms = roomsOf(getWork());
  return (
    <footer id="site-footer" className={s.footer}>
      <div className={`wrap ${s.inner}`}>
        <div className={s.ask}>
          <a href={`mailto:${site.email}`} className={s.write}>
            Write to Keshav
          </a>
          <p className={s.why}>For a system that has to be right, or an experiment worth running.</p>
          <div className={s.address}>
            <a href={`mailto:${site.email}`} className={s.mail}>
              {site.email}
            </a>
            <CopyEmail email={site.email} className={s.copy} />
          </div>
        </div>

        <nav className={s.directory} aria-label="Directory">
          <div className={s.col}>
            <h2 className={s.colHead}>The rooms</h2>
            <ol className={s.rooms}>
              {rooms.map((r) => (
                <li key={r.id}>
                  <Link href={`/#${r.id}`} className={s.room}>
                    <span className={s.roomNo}>{r.n}</span>
                    <span className={s.roomName}>{r.name}</span>
                    <span className={s.roomCount}>
                      {r.works.length} {r.works.length === 1 ? "work" : "works"}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
          <div className={s.col}>
            <h2 className={s.colHead}>Pages</h2>
            <ul className={s.list}>
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={`${n.href}/`} className={s.link}>
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className={s.col}>
            <h2 className={s.colHead}>Elsewhere</h2>
            <ul className={s.list}>
              <li>
                <a href={site.github} className={s.link}>
                  GitHub
                </a>
              </li>
              <li>
                <a href={site.linkedin} className={s.link}>
                  LinkedIn
                </a>
              </li>
              <li>
                <a href={site.ostrium} className={s.link}>
                  Ostrium Labs
                </a>
              </li>
            </ul>
          </div>
        </nav>

        <div className={s.base}>
          <p className={s.colophon}>
            Keshav, 2026. Set in Archivo. Every drawing is made from published figures. No cookies, no analytics.
          </p>
          <Link href="/#entrance" className={s.link}>
            Back to the entrance
          </Link>
        </div>
      </div>
    </footer>
  );
}
