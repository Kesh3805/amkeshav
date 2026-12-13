import { site } from "@/lib/site";
import s from "./Footer.module.css";

/* The exit wall: painted green again, like the entrance, with the one thing this site asks for set large. */
export function Footer() {
  return (
    <footer id="site-footer" className={s.footer}>
      <div className={`wrap ${s.inner}`}>
        <a href={`mailto:${site.email}`} className={s.write} data-widen="125">
          Write to Keshav
        </a>
        <p className={s.address}>
          <a href={`mailto:${site.email}`} className={s.mail}>
            {site.email}
          </a>
          . For a system that has to be right, or an experiment worth running.
        </p>
        <div className={s.row}>
          <ul className={s.links}>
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
          <p className={s.colophon}>Keshav, 2026. Set in Archivo. No cookies, no analytics.</p>
        </div>
      </div>
    </footer>
  );
}
