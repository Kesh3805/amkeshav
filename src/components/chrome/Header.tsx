import Link from "next/link";
import { nav, site } from "@/lib/site";
import { HeaderState } from "./HeaderState";
import { NavLinks } from "./NavLinks";
import s from "./Header.module.css";

export function Header() {
  return (
    <header className={s.header} data-header data-tone="paper">
      <div className={`wrap ${s.inner}`}>
        <Link href="/" className={s.brand}>
          Keshav
        </Link>
        <nav aria-label="Primary">
          <NavLinks items={nav} />
        </nav>
        <a href={`mailto:${site.email}`} className={s.write}>
          Email
        </a>
      </div>
      <HeaderState />
    </header>
  );
}
