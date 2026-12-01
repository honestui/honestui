import type { CSSProperties } from "react"

import styles from "@/components/about/about.module.css"
import { books } from "@/components/about/content"

const TONES = ["sea", "ink", "paper", "deep", "sea", "stone", "ink", "deep", "paper", "sea", "stone"]

/** Every book from the shelf in Connor's room, as spines. */
export function Shelf() {
  return (
    <ul className={styles.shelf}>
      {books.map(([title, author], i) => {
        // Long titles get thick, tall spines. The rest vary by a fixed sequence.
        const long = title.length > 24
        const spine = {
          "--thick": long ? 62 + ((i * 7) % 3) * 4 : 38 + ((i * 11) % 5) * 5,
          "--tall": Math.min(1, (long ? 0.86 : 0.7) + ((i * 37) % 9) * 0.03),
        } as CSSProperties
        return (
          <li data-band={i % 4 === 1 || undefined} data-tone={TONES[(i * 5) % TONES.length]} key={title} style={spine}>
            <span>
              {title}
              <span className="sr-only"> by {author}</span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}
