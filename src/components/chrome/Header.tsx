import Link from "next/link";
import { YouAreHere } from "@/components/exhibition/FloorPlan";
import { nav, site } from "@/lib/site";
import { NavLinks } from "./NavLinks";
import s from "./Header.module.css";

/* The exhibition's standard header: the name, the four rooms, and the one thing the site asks for. */
export function Header() {
  return (
    <header className={s.header} data-header>
      <div className={`wrap ${s.inner}`}>
        <div className={s.start}>
          <Link href="/" className={s.mark}>
            Keshav
          </Link>
          <YouAreHere />
        </div>
        <nav aria-label="Primary" className={s.nav}>
          <NavLinks items={nav} />
        </nav>
        <a href={`mailto:${site.email}`} className={s.write}>
          Write to me
        </a>
      </div>
      <span className={s.progress} aria-hidden="true" />
    </header>
  );
}
