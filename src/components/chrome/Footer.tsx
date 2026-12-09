import { site } from "@/lib/site";
import s from "./Footer.module.css";

// The footer's scene: an archive of drawers running to one light, drawn by the phosphor field as a halftone.
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const archive = `${base}/field/archive.jpg`;

/* The sign-off: the address set large, because writing to me is the one thing this site asks for. On a tall enough
   screen the footer waits behind the page, and the page lifts off it like a curtain. */
export function Footer() {
  return (
    <footer id="site-footer" className={s.footer}>
      <div className={`wrap ${s.inner}`}>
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
      <div className={s.scene} data-field="scene" data-src={archive} aria-hidden="true">
        {/* A decorative picture for the no-WebGL fallback; the static export serves it as is. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={s.picture} src={archive} alt="" loading="lazy" decoding="async" />
        <p className={s.mark} data-field-text>
          KESHAV
        </p>
      </div>
      </div>
    </footer>
  );
}
