"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"

import styles from "@/components/landing/landing.module.css"
import { useThemeScope } from "@/components/landing/theme-scope"
import { EXAMPLE_VIEWPORTS, SHOWCASE_PHONE } from "@/lib/examples"

/** Time for the app to draw its first frame after it loads. */
const SETTLE_MS = 700

function subscribeToLayout(onChange: () => void) {
  const query = window.matchMedia(SHOWCASE_PHONE)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/**
 * The example itself, running inside the window. The wheel keeps scrolling the
 * page until someone clicks into the app, so it never traps a reader.
 */
export function LiveApp({ href, name, onReady }: { href: string; name: string; onReady: () => void }) {
  const ref = useRef<HTMLIFrameElement>(null)
  const phone = useSyncExternalStore(
    subscribeToLayout,
    () => window.matchMedia(SHOWCASE_PHONE).matches,
    () => false,
  )
  const size = phone ? EXAMPLE_VIEWPORTS.phone : EXAMPLE_VIEWPORTS.desktop
  const { accent } = useThemeScope().state
  const [ready, setReady] = useState(false)
  const [loaded, setLoaded] = useState(0)
  const readyRef = useRef(onReady)

  useEffect(() => {
    readyRef.current = onReady
  }, [onReady])

  useEffect(() => {
    const frame = ref.current
    const host = frame?.parentElement
    if (!frame || !host) return
    const fit = () => frame.style.setProperty("--fit", String(host.offsetWidth / size.width))
    const observer = new ResizeObserver(fit)
    observer.observe(host)
    fit()
    return () => observer.disconnect()
  }, [size])

  useEffect(() => {
    const frame = ref.current
    const view = frame?.contentWindow
    if (!loaded || !frame || !view) return
    const onWheel = (event: WheelEvent) => {
      if (document.activeElement === frame) return
      event.preventDefault()
      event.stopPropagation()
      frame.dispatchEvent(
        new WheelEvent("wheel", {
          bubbles: true,
          cancelable: true,
          deltaMode: event.deltaMode,
          deltaX: event.deltaX,
          deltaY: event.deltaY,
        }),
      )
    }
    view.addEventListener("wheel", onWheel, { capture: true, passive: false })
    const timeout = window.setTimeout(() => {
      setReady(true)
      readyRef.current()
    }, SETTLE_MS)
    return () => {
      view.removeEventListener("wheel", onWheel, { capture: true })
      window.clearTimeout(timeout)
    }
  }, [loaded])

  useEffect(() => {
    const root = ref.current?.contentDocument?.documentElement
    if (!root) return
    if (accent === "indigo") root.removeAttribute("data-accent-color")
    else root.setAttribute("data-accent-color", accent)
  }, [accent, loaded])

  return (
    <iframe
      className={styles.live}
      data-ready={ready || undefined}
      height={size.height}
      name="honest-ui-live"
      onLoad={() => setLoaded((count) => count + 1)}
      ref={ref}
      src={href}
      title={`${name}, running live`}
      width={size.width}
    />
  )
}
