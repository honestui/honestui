"use client";

import styles from "@/components/docs/layout/docs-shell.module.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LIBRARY_LINKS, TEAMS_LINK } from "@/globals/constants/header-links";
import { libraryFromPathname } from "./provider-switcher";

const LINKS = [...LIBRARY_LINKS, TEAMS_LINK].map((link) => ({
  ...link,
  library: libraryFromPathname(link.href),
}));

export function HeaderNav() {
  const activeLibrary = libraryFromPathname(usePathname());

  return (
    <nav aria-label="Main" className={styles.headerNav}>
      {LINKS.map((link) => (
        <Link
          key={link.href}
          aria-current={activeLibrary && link.library === activeLibrary ? "true" : undefined}
          className={styles.headerLink}
          href={link.href}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
