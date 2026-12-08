import { site } from "@/lib/site";
import s from "./Footer.module.css";

/* The sign-off: the address set large, because writing to me is the one thing this site asks for. */
export function Footer() {
  return (
    <footer className={`wrap ${s.footer}`}>
      <p className={s.ask}>Write to me</p>
      <a href={`mailto:${site.email}`} className={s.email}>
        {site.email}
      </a>
      <div className={s.row}>
        <ul className={s.contact}>
          <li>
            <a href={site.github} className="link">
              GitHub
            </a>
          </li>
          <li>
            <a href={site.linkedin} className="link">
              LinkedIn
            </a>
          </li>
        </ul>
        <p className={s.colophon}>Keshav, 2026. Set in Newsreader, IBM Plex Sans and JetBrains Mono. No cookies, no analytics.</p>
      </div>
    </footer>
  );
}
