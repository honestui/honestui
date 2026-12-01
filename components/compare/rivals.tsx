import styles from "@/components/compare/compare.module.css"
import { IntentLink } from "@/components/landing/intent-link"
import type { PublishedComparison } from "@/lib/comparisons"

/** Every comparison as a switch. Pointing at one flips it, and the sea pours from its thumb. */
export function Rivals({ items }: { items: PublishedComparison[] }) {
  return (
    <ul className={styles.rivals}>
      {items.map((item) => (
        <li key={item.url}>
          <IntentLink className={styles.rival} href={item.url}>
            <span aria-hidden="true" className={styles.rivalSwitch} />
            <span className={styles.rivalName}>
              <span className="sr-only">HonestUI vs </span>
              {item.data.competitor}
            </span>
            <span className={styles.rivalText}>{item.data.summary ?? item.data.description}</span>
          </IntentLink>
        </li>
      ))}
    </ul>
  )
}
