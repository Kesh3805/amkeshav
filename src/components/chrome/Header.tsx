import Link from "next/link";
import { Mark } from "@/components/brand/Mark";
import { nav, site } from "@/lib/site";
import { HeaderState } from "./HeaderState";
import { NavLinks } from "./NavLinks";
import s from "./Header.module.css";

export function Header() {
  return (
    <header className={s.header} data-header data-tone="night">
      <div className={`wrap ${s.inner}`}>
        <Link href="/" className={s.brand}>
          <Mark />
          <span className={s.name}>Keshav</span>
        </Link>
        <nav aria-label="Primary" className={s.nav}>
          <NavLinks items={nav} />
        </nav>
        <a href={`mailto:${site.email}`} className={s.write}>
          <span>Write to me</span>
        </a>
      </div>
      <span className={s.progress} aria-hidden="true" />
      <HeaderState />
    </header>
  );
}
