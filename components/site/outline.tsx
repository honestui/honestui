"use client"

import { useEffect, useState, type ReactNode } from "react"

import styles from "@/components/site/site.module.css"

/** Where a heading counts as reached, below the fixed header. */
const READING_LINE = 140

/** The article's sections, with the one being read in ink. */
export function Outline({ items }: { items: { id: string; title: ReactNode }[] }) {
  const [active, setActive] = useState(items[0]?.id)

  useEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      let current = items[0]?.id
      for (const { id } of items) {
        const top = document.getElementById(id)?.getBoundingClientRect().top
        if (top !== undefined && top <= READING_LINE) current = id
      }
      setActive(current)
    }
    const onScroll = () => {
      frame ||= requestAnimationFrame(read)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
    }
  }, [items])

  return (
    <nav aria-label="On this page" className={styles.outline}>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <a aria-current={item.id === active ? "location" : undefined} href={`#${item.id}`}>
              {item.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
