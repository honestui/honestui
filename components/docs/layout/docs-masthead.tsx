import type { ReactNode } from "react";

import styles from "@/components/docs/mdx/docs-page.module.css";

/** A docs page's title at the size of the landing page's, with what it is and what to do under it. */
export function DocsMasthead({ title, lead, actions }: { title: ReactNode; lead?: ReactNode; actions?: ReactNode }) {
  return (
    <header className={styles.masthead}>
      <h1 className={styles.title} data-slot="docs-title">
        {title}
      </h1>
      <div className={styles.lead}>{lead}</div>
      {actions && <div className={styles.leadActions}>{actions}</div>}
    </header>
  );
}
