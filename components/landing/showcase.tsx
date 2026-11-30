"use client"

import { Tabs } from "@base-ui/react/tabs"
import { ArrowLeft, ArrowRight } from "honestui/icons"
import Image from "next/image"
import { useCallback, useEffect, useRef } from "react"

import { IntentLink } from "@/components/landing/intent-link"
import styles from "@/components/landing/landing.module.css"
import { distance, useCarousel, wrap } from "@/components/landing/use-carousel"

export type ShowcaseItem = {
  id: string
  name: string
  label: string
  description: string
  href: string
  alt: string
}

/** Where a slide sits, so the server and the first paint already agree. */
function slideStyle(d: number) {
  const near = Math.min(Math.max(d, -1), 1)
  return {
    "--d": d.toFixed(4),
    "--near": near.toFixed(4),
    "--away": Math.abs(near).toFixed(4),
    visibility: Math.abs(d) > 2.2 ? "hidden" : "visible",
  }
}

/** Real example apps in an endless row: one in front, its neighbors beside it. */
export function Showcase({ items, title }: { items: ShowcaseItem[]; title: string }) {
  const count = items.length
  const stageRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const draw = useCallback(
    (position: number) => {
      stageRef.current?.querySelectorAll<HTMLElement>("[data-slide]").forEach((slide, index) => {
        for (const [name, value] of Object.entries(slideStyle(distance(index, position, count)))) {
          slide.style.setProperty(name, value)
        }
      })
      listRef.current?.style.setProperty("--at", wrap(position, count).toFixed(4))
    },
    [count],
  )

  const { active, by, select } = useCarousel({ count, stageRef, draw })
  const current = items[active]

  // On a phone the tabs scroll sideways; keep the current one in view.
  useEffect(() => {
    const scroller = listRef.current?.parentElement
    const tab = listRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[active]
    if (!scroller || !tab || scroller.scrollWidth <= scroller.clientWidth) return
    scroller.scrollTo({ left: tab.offsetLeft - (scroller.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" })
  }, [active])

  return (
    <section aria-labelledby="showcase-title" className={styles.showcase}>
      <Tabs.Root
        onValueChange={(value) => select(items.findIndex((item) => item.id === value))}
        value={current.id}
      >
        <div className={styles.stage} ref={stageRef}>
          {items.map((item, index) => (
            <Tabs.Panel
              className={styles.slide}
              data-slide=""
              // Neighbors stay visible beside the window; inert keeps them out of reach.
              hidden={false}
              inert={index !== active}
              keepMounted
              key={item.id}
              // The first paint only; draw() owns these from then on.
              style={slideStyle(distance(index, 0, count)) as React.CSSProperties}
              tabIndex={-1}
              value={item.id}
            >
              <IntentLink
                aria-label={`Open ${item.name}`}
                className={styles.window}
                draggable={false}
                href={item.href}
                tabIndex={-1}
              >
                {(["light", "dark"] as const).map((theme) => (
                  <Image
                    alt={item.alt}
                    className={theme === "light" ? "dark:hidden" : "hidden dark:block"}
                    draggable={false}
                    fetchPriority={index === 0 ? "high" : undefined}
                    height={850}
                    key={theme}
                    loading="lazy"
                    sizes="(min-width: 1280px) 1200px, 94vw"
                    src={`/landing/${item.id}${theme === "dark" ? "-dark" : ""}.webp`}
                    width={1360}
                  />
                ))}
              </IntentLink>
            </Tabs.Panel>
          ))}
        </div>

        <div className={styles.showcaseTabs}>
          <Tabs.List aria-label="Example app" className={styles.showcaseList} ref={listRef}>
            {items.map((item) => (
              <Tabs.Tab className={styles.showcaseTab} key={item.id} value={item.id}>
                {item.label}
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </div>

        <div className={styles.showcaseBar}>
          <div className={styles.showcaseCaption}>
            <h2 id="showcase-title">{title}</h2>
            <p key={current.id}>{current.description}</p>
          </div>
          <div className={styles.showcaseActions}>
            <button aria-label="Previous app" onClick={() => by(-1)} type="button">
              <ArrowLeft aria-hidden="true" />
            </button>
            <button aria-label="Next app" onClick={() => by(1)} type="button">
              <ArrowRight aria-hidden="true" />
            </button>
            <IntentLink aria-label={`Open live app: ${current.name}`} className={styles.showcaseOpen} href={current.href}>
              Open live app
            </IntentLink>
          </div>
        </div>
      </Tabs.Root>
    </section>
  )
}
