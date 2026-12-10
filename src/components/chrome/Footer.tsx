import Link from "next/link";
import { nav, site } from "@/lib/site";
import s from "./Footer.module.css";

/* The exit wall: painted green again, like the entrance, with the one thing this site asks for set large. */
export function Footer() {
  return (
    <footer id="site-footer" className={s.footer}>
      <div className={`wrap ${s.inner}`}>
        <a href={`mailto:${site.email}`} className={s.email}>
          Write to Keshav
        </a>
        <p className={s.address}>
          {site.email}. For a system that has to be right, or an experiment worth running.
        </p>
        <div className={s.row}>
          <ul className={s.contact}>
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
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={`${n.href}/`} className={s.link}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className={s.colophon}>Keshav, 2026. Set in Archivo. Every drawing is made from published figures. No cookies, no analytics.</p>
        </div>
      </div>
    </footer>
  );
}
