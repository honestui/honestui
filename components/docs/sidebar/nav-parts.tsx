"use client";

import styles from "@/components/docs/layout/docs-shell.module.css";
import { useSidebar } from "@/components/ui/sidebar";
import Link from "next/link";
import { useId, type ReactNode } from "react";
import { isRecentlyReleased } from "./new-pages";

export function NavGroup({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();

  return (
    <div className={styles.navGroup}>
      <div className={styles.navLabel} id={id}>
        {label}
      </div>
      <ul aria-labelledby={id} className={styles.navList}>
        {children}
      </ul>
    </div>
  );
}

export function NewChip() {
  return <span className={styles.navChip}>New</span>;
}

export function NavLink({
  href,
  active,
  current = "page",
  count,
  onClick,
  children,
}: {
  href: string;
  active: boolean;
  /** What `aria-current` says while the link is active. */
  current?: "page" | "location";
  count?: number;
  onClick?: () => void;
  children: ReactNode;
}) {
  const { isMobile, setOpenMobile } = useSidebar();

  return (
    <li>
      <Link
        aria-current={active ? current : undefined}
        className={styles.navItem}
        data-active={active ? "" : undefined}
        href={href}
        onClick={() => {
          onClick?.();
          if (isMobile) setOpenMobile(false);
        }}
      >
        <span>{children}</span>
        {count !== undefined && <span className={styles.navCount}>{count}</span>}
        {isRecentlyReleased(href) && <NewChip />}
      </Link>
    </li>
  );
}
