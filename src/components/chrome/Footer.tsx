import { ExternalArrow } from "@/components/chrome/ExternalArrow";
import Link from "next/link";
import { site } from "@/lib/site";
import s from "./Footer.module.css";

export function Footer() {
  return (
    <footer id="site-footer" className={s.footer} data-surface="night">
      <div className={`wrap ${s.inner}`}>
        <div className={s.top}>
          <p className={s.ask}>
            Interested in working together on backend systems, developer tools or AI infrastructure? <br />
            <a href={`mailto:${site.email}`} className={s.mail}>
              {site.email}
            </a>
          </p>
          <ul className={s.links}>
            <li>
              <a href={site.github} className={s.link}>
                GitHub{" "}
                <span aria-hidden="true">
                  <ExternalArrow />
                </span>
              </a>
            </li>
            <li>
              <a href={site.linkedin} className={s.link}>
                LinkedIn{" "}
                <span aria-hidden="true">
                  <ExternalArrow />
                </span>
              </a>
            </li>
            <li>
              <a href={site.ostrium} className={s.link}>
                Ostrium Labs{" "}
                <span aria-hidden="true">
                  <ExternalArrow />
                </span>
              </a>
            </li>
          </ul>
        </div>
        <div className={s.bottom}>
          <p>Keshav · India</p>
          <Link href="/resume/">Résumé →</Link>
        </div>
      </div>
    </footer>
  );
}
