"use client"

import { Tabs } from "@base-ui/react/tabs"
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from "honestui/icons"
import Image from "next/image"
import { useCallback, useEffect, useRef, useState } from "react"

import { IntentLink } from "@/components/landing/intent-link"
import { LiveApp } from "@/components/landing/live-app"
import styles from "@/components/landing/landing.module.css"
import { unpack } from "@/components/landing/packed-code"
import type { AppSource } from "@/components/landing/sources"
import { distance, useCarousel, wrap } from "@/components/landing/use-carousel"
import { cn } from "@/lib/utils"

export type ShowcaseItem = {
  id: string
  name: string
  label: string
  description: string
  href: string
  alt: string
  source?: AppSource
}

/** How far across the window the interface reaches when the page opens, in percent. */
const SPLIT = 62
const SPLIT_STEP = 5
/** How long the pointer rests on the window before the app starts. */
const DWELL_MS = 450

const clamp = (value: number) => Math.min(Math.max(value, 0), 100)

/** The app's own source beside its interface, and the line you drag between them. */
function Split({ name, source, value, onChange }: { name: string; source: AppSource; value: number; onChange: (value: number) => void }) {
  const ref = useRef<HTMLDivElement>(null)

  const place = (clientX: number) => {
    const box = ref.current?.parentElement?.getBoundingClientRect()
    if (box) onChange(clamp(((clientX - box.left) / box.width) * 100))
  }

  return (
    <>
      <div aria-hidden="true" className={styles.sourceSide}>
        <div className="dark">
          <p>
            <span>{source.path}</span>
          </p>
          <div
            className={styles.codeScroll}
            dangerouslySetInnerHTML={{ __html: unpack(source.html) }}
            style={{ "--first-line": source.first - 1 } as React.CSSProperties}
          />
        </div>
      </div>
      <div
        aria-label={`Interface or source of ${name}`}
        aria-orientation="horizontal"
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={Math.round(value)}
        aria-valuetext={`${Math.round(value)}% interface, ${100 - Math.round(value)}% source`}
        className={styles.divider}
        data-no-drag=""
        onKeyDown={(event) => {
          const next = {
            ArrowLeft: value - SPLIT_STEP,
            ArrowRight: value + SPLIT_STEP,
            Home: 0,
            End: 100,
          }[event.key]
          if (next === undefined) return
          event.preventDefault()
          event.stopPropagation()
          onChange(clamp(next))
        }}
        onLostPointerCapture={(event) => {
          const stage = event.currentTarget.closest<HTMLElement>("[data-stage]")
          if (stage) delete stage.dataset.splitting
        }}
        onPointerDown={(event) => {
          if (event.button !== 0) return
          event.currentTarget.setPointerCapture(event.pointerId)
          const stage = event.currentTarget.closest<HTMLElement>("[data-stage]")
          if (stage) stage.dataset.splitting = ""
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) place(event.clientX)
        }}
        ref={ref}
        role="slider"
        tabIndex={0}
      >
        <span aria-hidden="true">
          <ChevronLeft />
          <ChevronRight />
        </span>
      </div>
    </>
  )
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

/**
 * The names, as one endless line. The one in front stands at the left edge; a
 * name that has passed it fades, then comes round again at the far end.
 */
function drawReel(list: HTMLElement | null, reel: HTMLElement | null, widths: number[], position: number) {
  if (!list || !reel || !widths.length) return
  const count = widths.length
  const starts = widths.map((_, index) => widths.slice(0, index).reduce((sum, width) => sum + width, 0))
  const total = starts[count - 1] + widths[count - 1]
  const front = Math.floor(position) % count
  const scrolled = starts[front] + (position - Math.floor(position)) * widths[front]
  reel.dataset.unit = String(widths[front])
  ;[...list.children].forEach((child, index) => {
    const word = child as HTMLElement
    const gone = starts[index] + widths[index] <= scrolled
    const x = starts[index] - scrolled + (gone ? total : 0)
    const away = Math.min(Math.abs(distance(index, position, count)), 1)
    word.style.setProperty("--x", `${(x - starts[index]).toFixed(1)}px`)
    word.style.setProperty("--away", away.toFixed(4))
    word.style.setProperty("--left", Math.min(Math.max(-x / widths[index], 0), 1).toFixed(4))
  })
}

/** Real example apps in an endless row: one in front, its neighbors beside it. */
export function Showcase({ items, title }: { items: ShowcaseItem[]; title: string }) {
  const count = items.length
  const stageRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const reelRef = useRef<HTMLDivElement>(null)
  const widths = useRef<number[]>([])

  const draw = useCallback(
    (position: number) => {
      stageRef.current?.querySelectorAll<HTMLElement>("[data-slide]").forEach((slide, index) => {
        for (const [name, value] of Object.entries(slideStyle(distance(index, position, count)))) {
          slide.style.setProperty(name, value)
        }
      })
      drawReel(listRef.current, reelRef.current, widths.current, wrap(position, count))
    },
    [count],
  )

  const { active, by, redraw, select } = useCarousel({ count, stageRef, reelRef, draw })
  const current = items[active]
  const [split, setSplit] = useState(SPLIT)
  const touched = useRef(false)
  const [live, setLive] = useState<string | null>(null)
  const dwell = useRef(0)

  // An app runs only while it is in front.
  const running = live === current.id

  const rest = (event: React.PointerEvent) => {
    window.clearTimeout(dwell.current)
    if (running || event.pointerType !== "mouse") return
    if (!window.matchMedia("(min-width: 1024px)").matches) return
    const { id } = current
    dwell.current = window.setTimeout(() => {
      if (stageRef.current?.dataset.dragging === undefined) setLive(id)
    }, DWELL_MS)
  }
  const leave = () => window.clearTimeout(dwell.current)

  useEffect(() => () => window.clearTimeout(dwell.current), [])

  // Once the app is running, its source steps aside, unless someone placed the line.
  const onReady = useCallback(() => {
    if (!touched.current) setSplit(100)
  }, [])

  // The words set their own widths, which change with the screen and the font.
  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const observer = new ResizeObserver(() => {
      widths.current = [...list.children].map((word) => (word as HTMLElement).offsetWidth)
      redraw()
    })
    for (const word of list.children) observer.observe(word)
    return () => observer.disconnect()
  }, [redraw])

  return (
    <section aria-labelledby="showcase-title" className={styles.showcase}>
      <Tabs.Root
        onValueChange={(value) => select(items.findIndex((item) => item.id === value))}
        value={current.id}
      >
        <div
          className={styles.stage}
          data-stage=""
          ref={stageRef}
          style={{ "--split": `${split}%` } as React.CSSProperties}
        >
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
                onPointerDown={leave}
                onPointerEnter={index === active ? rest : undefined}
                onPointerLeave={leave}
                tabIndex={-1}
              >
                {(["light", "dark"] as const).map((theme) => (
                  <Image
                    alt={item.alt}
                    className={cn(styles.wideShot, theme === "light" ? "dark:hidden" : "hidden dark:block")}
                    draggable={false}
                    fetchPriority={index === 0 ? "high" : undefined}
                    height={850}
                    key={theme}
                    loading="lazy"
                    sizes="(min-width: 2540px) 1720px, (min-width: 1539px) calc(52vw + 400px), (min-width: 1280px) 1200px, 94vw"
                    src={`/landing/${item.id}${theme === "dark" ? "-dark" : ""}.webp`}
                    width={1360}
                  />
                ))}
                {(["light", "dark"] as const).map((theme) => (
                  <Image
                    alt={item.alt}
                    className={cn(styles.phoneShot, theme === "light" ? "dark:hidden" : "hidden dark:block")}
                    draggable={false}
                    fetchPriority={index === 0 ? "high" : undefined}
                    height={490}
                    key={theme}
                    loading="lazy"
                    sizes="92vw"
                    src={`/landing/${item.id}-phone${theme === "dark" ? "-dark" : ""}.webp`}
                    width={390}
                  />
                ))}
              </IntentLink>
              {index === active && (running || item.source) ? (
                <div className={styles.overlay}>
                  {running ? <LiveApp href={item.href} key={`live-${item.id}`} name={item.name} onReady={onReady} /> : null}
                  {item.source ? (
                    <Split
                      key={`split-${item.id}`}
                      name={item.name}
                      onChange={(value) => {
                        touched.current = true
                        setSplit(value)
                      }}
                      source={item.source}
                      value={split}
                    />
                  ) : null}
                </div>
              ) : null}
            </Tabs.Panel>
          ))}
        </div>

        <div className={styles.showcaseIntro}>
          <h2 id="showcase-title">{title}</h2>
          <p>Rest on the app to use it here. Drag the line to read its source.</p>
        </div>

        <div className={styles.reel} ref={reelRef}>
          <Tabs.List activateOnFocus aria-label="Example app" className={styles.reelList} ref={listRef}>
            {items.map((item, index) => (
              <Tabs.Tab
                className={styles.reelWord}
                key={item.id}
                style={{ "--away": index === 0 ? 0 : 1 } as React.CSSProperties}
                value={item.id}
              >
                {item.label}
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </div>

        <div className={styles.showcaseBar}>
          <p className={styles.showcaseCaption} key={current.id}>
            {current.description}
          </p>
          <div className={styles.showcaseActions}>
            <button aria-label="Previous app" onClick={() => by(-1)} type="button">
              <ArrowLeft aria-hidden="true" />
            </button>
            <button aria-label="Next app" onClick={() => by(1)} type="button">
              <ArrowRight aria-hidden="true" />
            </button>
            <button
              aria-pressed={running}
              className={styles.showcaseRun}
              onClick={() => {
                setLive(running ? null : current.id)
                setSplit(running ? SPLIT : 100)
              }}
              type="button"
            >
              {running ? "Stop" : "Run here"}
            </button>
            <IntentLink aria-label={`Open live app: ${current.name}`} className={styles.showcaseOpen} href={current.href}>
              Open live app
              <ArrowUpRight aria-hidden="true" />
            </IntentLink>
          </div>
        </div>
      </Tabs.Root>
    </section>
  )
}
