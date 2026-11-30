"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"

import { GithubIcon } from "@/assets/icons"
import { BrandWordmark } from "@/components/brand-wordmark"
import ThemeSwitcher from "@/components/docs/sidebar/theme-switcher"
import { HERO_ACTIONS_ID } from "@/components/landing/hero-actions"
import { IntentLink } from "@/components/landing/intent-link"
import styles from "@/components/landing/landing.module.css"

const links = [
  { label: "Components", href: "/docs/component-guide" },
  { label: "Charts", href: "/docs/charts" },
  { label: "AI", href: "/docs/ai" },
  { label: "Examples", href: "/docs/examples" },
  { label: "Docs", href: "/docs" },
]

/** Scroll distance before the bar gets its surface. */
const LIFT_AT = 24

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true })
  return () => window.removeEventListener("scroll", onChange)
}

/**
 * At the top the header is white type on the wave. Once the page scrolls, a
 * surface fades in behind it; the logo and links never move sideways. Pages
 * without buttons in the hero offer "Get started" as soon as they scroll.
 */
export function LandingHeader({ ctaOnScroll = false }: { ctaOnScroll?: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const lifted = useSyncExternalStore(
    subscribe,
    () => window.scrollY > LIFT_AT,
    () => false,
  )
  const [pastHero, setPastHero] = useState(false)
  const [open, setOpen] = useState(false)
  const showCta = ctaOnScroll ? lifted : pastHero

  useEffect(() => {
    const actions = document.getElementById(HERO_ACTIONS_ID)
    if (!actions) return
    const observer = new IntersectionObserver(
      ([entry]) => setPastHero(!entry.isIntersecting && entry.boundingClientRect.top < 80),
      { rootMargin: "-76px 0px 0px" },
    )
    observer.observe(actions)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setOpen(false)
      toggleRef.current?.focus()
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false)
    }
    const wide = window.matchMedia("(min-width: 900px)")
    const onWide = () => setOpen(false)
    document.addEventListener("keydown", onKeyDown)
    document.addEventListener("pointerdown", onPointerDown)
    wide.addEventListener("change", onWide)
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      document.removeEventListener("pointerdown", onPointerDown)
      wide.removeEventListener("change", onWide)
    }
  }, [open])

  return (
    <header
      className={styles.header}
      data-lifted={lifted || open || undefined}
      onBlur={(event) => {
        if (open && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      ref={ref}
    >
      <div className={styles.headerBar}>
        <div className={styles.headerRow}>
          <IntentLink aria-label="Honest UI home" className={styles.brand} href="/">
            <BrandWordmark className="text-[17px]" markClassName="size-7" />
          </IntentLink>
          <nav aria-label="Main" className={styles.headerNav}>
            {links.map((link) => (
              <IntentLink className={styles.headerLink} href={link.href} key={link.href}>
                {link.label}
              </IntentLink>
            ))}
          </nav>
          <div className={styles.headerTools}>
            <a
              aria-label="Honest UI on GitHub (opens in a new tab)"
              className={styles.headerIcon}
              href="https://github.com/honestui/honestui"
              rel="noreferrer"
              target="_blank"
            >
              <GithubIcon aria-hidden="true" />
            </a>
            <ThemeSwitcher />
            <div className={styles.headerCta} data-shown={showCta || undefined} inert={!showCta}>
              <div>
                <IntentLink href="/docs/get-started">Get started</IntentLink>
              </div>
            </div>
            <button
              aria-controls="landing-menu"
              aria-expanded={open}
              aria-label={open ? "Close menu" : "Open menu"}
              className={styles.menuToggle}
              onClick={() => setOpen((value) => !value)}
              ref={toggleRef}
              type="button"
            >
              <span aria-hidden="true" />
              <span aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className={styles.menu} data-open={open || undefined} id="landing-menu" inert={!open}>
          <nav aria-label="Menu">
            {links.map((link) => (
              <IntentLink href={link.href} key={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </IntentLink>
            ))}
            <IntentLink className={styles.menuCta} href="/docs/get-started" onClick={() => setOpen(false)}>
              Get started
            </IntentLink>
          </nav>
        </div>
      </div>
    </header>
  )
}
