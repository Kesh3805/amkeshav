import { TextPressure } from "@/components/bits/TextPressure";
import { site } from "@/lib/site";
import s from "./Footer.module.css";

/* The last wall on every page: the ask, the address, where else to find me, and the name set as wide as the page.
   On a page that ends with its own contact wall, the footer drops its ask and keeps only the address and links. */
export function Footer() {
  return (
    <footer id="site-footer" className={s.footer} data-surface="night">
      <div className={`wrap ${s.inner}`}>
        <div className={s.top}>
          <p className={s.ask}>
            <span className={s.askLead}>For a system that has to be right, or an experiment worth running: </span>
            <a href={`mailto:${site.email}`} className={s.mail} data-cursor="Email">
              {site.email}
            </a>
          </p>
          <ul className={s.links}>
            <li>
              <a href={site.github} className={s.link}>
                GitHub <span aria-hidden="true">↗</span>
              </a>
            </li>
            <li>
              <a href={site.linkedin} className={s.link}>
                LinkedIn <span aria-hidden="true">↗</span>
              </a>
            </li>
            <li>
              <a href={site.ostrium} className={s.link}>
                Ostrium Labs <span aria-hidden="true">↗</span>
              </a>
            </li>
          </ul>
        </div>
        <p className={s.word}>
          <TextPressure text="KESHAV" label="Keshav" />
        </p>
        <div className={s.bottom}>
          <p>Keshav, 2026</p>
          <p>Set in Archivo. Built with Next.js, GSAP, Lenis and three.js.</p>
          <p>No cookies, no analytics.</p>
        </div>
      </div>
    </footer>
  );
}
