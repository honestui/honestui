import type { CSSProperties } from "react";

import styles from "@/components/docs/start/start.module.css";

export type Release = { date: string; href: string; changes: number };

/** Every release in the changelog, a dot for each change. */
export function ReleaseDots({ releases }: { releases: Release[] }) {
  const ordered = [...releases].reverse();
  const month = (date: string) => date.split(" ")[0];

  return (
    <nav aria-label="Releases" className={styles.releases}>
      <ul>
        {ordered.map(({ date, href, changes }, index) => (
          <li key={href} style={{ "--i": index } as CSSProperties}>
            <a aria-label={`${date}, ${changes} ${changes === 1 ? "change" : "changes"}`} href={href}>
              <span aria-hidden="true" className={styles.dots} style={{ "--count": changes } as CSSProperties} />
              <span aria-hidden="true" className={styles.releaseTip}>{date.split(",")[0]}</span>
            </a>
            {(index === 0 || month(ordered[index - 1].date) !== month(date)) && <small aria-hidden="true">{month(date).slice(0, 3)}</small>}
          </li>
        ))}
      </ul>
      <p aria-hidden="true">Each dot is a change. Choose a date to read it.</p>
    </nav>
  );
}
