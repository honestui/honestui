import Link from "next/link";
import type { ReactNode } from "react";

import styles from "@/components/docs/mdx/docs-page.module.css";

type Page = { title: ReactNode; description?: ReactNode; url: string };

function Onward({ to, title, description, url }: Page & { to: "previous" | "next" }) {
  return (
    <Link className={styles.onwardLink} data-to={to} href={url}>
      <span className={styles.onwardLabel}>{to === "next" ? "Next" : "Previous"}</span>
      <span className={styles.onwardTitle}>{title}</span>
      {description && <span className={styles.onwardText}>{description}</span>}
    </Link>
  );
}

/** The pages on either side, in dots that fill into ink under the pointer. */
export function MDXNavigation({ previous, next }: { previous?: Page; next?: Page }) {
  return (
    <nav aria-label="Previous and next pages" className={styles.onward}>
      {previous && <Onward to="previous" {...previous} />}
      {next && <Onward to="next" {...next} />}
    </nav>
  );
}
