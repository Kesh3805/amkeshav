import { site } from "@/lib/site";
import s from "./Footer.module.css";

export function Footer() {
  return (
    <footer id="site-footer" className={s.footer} data-surface="paper">
      <div className={`wrap ${s.inner}`}>
        <a href={`mailto:${site.email}`}>{site.email}</a>
        <a href={site.github}>GitHub</a>
        <a href={site.linkedin}>LinkedIn</a>
        <a href={site.ostrium}>Ostrium Labs</a>
      </div>
    </footer>
  );
}
