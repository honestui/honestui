"use client";

import styles from "@/components/docs/layout/docs-shell.module.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isRecentlyReleased } from "./new-pages";
import { areaFromPathname, type ProductArea } from "./provider-switcher";

const LINKS: { area: ProductArea; label: string; href: string }[] = [
  { area: "components", label: "Components", href: "/docs" },
  { area: "marketing", label: "Marketing", href: "/docs/marketing" },
  { area: "charts", label: "Charts", href: "/docs/charts" },
  { area: "ai", label: "AI", href: "/docs/ai" },
  { area: "examples", label: "Examples", href: "/docs/examples" },
];

export function HeaderNav() {
  const activeArea = areaFromPathname(usePathname());

  return (
    <nav aria-label="Main" className={styles.headerNav}>
      {LINKS.map((link) => (
        <Link
          key={link.area}
          aria-current={link.area === activeArea ? "true" : undefined}
          className={styles.headerLink}
          data-active={link.area === activeArea ? "" : undefined}
          href={link.href}
        >
          {link.label}
          {isRecentlyReleased(link.href) && <span className={styles.headerChip}>New</span>}
        </Link>
      ))}
    </nav>
  );
}
