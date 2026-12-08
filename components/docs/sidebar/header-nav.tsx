"use client";

import styles from "@/components/docs/layout/docs-shell.module.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isRecentlyReleased } from "./new-pages";
import { areaFromPathname, type ProductArea } from "./provider-switcher";

const LINKS: { area?: ProductArea; label: string; href: string }[] = [
  { area: "components", label: "Components", href: "/docs" },
  { area: "marketing", label: "Marketing", href: "/docs/marketing" },
  { area: "saas", label: "SaaS", href: "/docs/saas" },
  { area: "charts", label: "Charts", href: "/docs/charts" },
  { area: "ai", label: "AI", href: "/docs/ai" },
  { area: "examples", label: "Examples", href: "/docs/examples" },
  // Not a docs area, so it's never marked as the current one.
  { label: "Teams", href: "/teams" },
];

export function HeaderNav() {
  const activeArea = areaFromPathname(usePathname());
  const isActive = (area?: ProductArea) => area !== undefined && area === activeArea;

  return (
    <nav aria-label="Main" className={styles.headerNav}>
      {LINKS.map((link) => (
        <Link
          key={link.href}
          aria-current={isActive(link.area) ? "true" : undefined}
          className={styles.headerLink}
          data-active={isActive(link.area) ? "" : undefined}
          href={link.href}
        >
          {link.label}
          {isRecentlyReleased(link.href) && <span className={styles.headerChip}>New</span>}
        </Link>
      ))}
    </nav>
  );
}
