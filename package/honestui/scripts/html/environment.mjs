// A browser-like environment for rendering the registry components in Node.
// Base UI needs a DOM to open popups and render portals, which a server
// render never does.
import { JSDOM } from "jsdom"

export function installDom() {
  const dom = new JSDOM("<!doctype html><html><body></body></html>", {
    pretendToBeVisual: true,
    url: "http://localhost/",
  })
  const { window } = dom

  for (const key of Object.getOwnPropertyNames(window)) {
    if (key in globalThis) continue
    try {
      globalThis[key] = window[key]
    } catch {
      // Read-only globals keep Node's value.
    }
  }
  globalThis.window = window
  globalThis.document = window.document
  Object.defineProperty(globalThis, "navigator", { value: window.navigator, configurable: true })

  class Observer {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return []
    }
  }
  for (const name of ["ResizeObserver", "IntersectionObserver"]) {
    globalThis[name] = window[name] = Observer
  }
  const matchMedia = (media) => ({
    matches: false,
    media,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  })
  window.matchMedia = globalThis.matchMedia = matchMedia
  window.Element.prototype.scrollIntoView = () => {}
  window.Element.prototype.getAnimations = () => []
  window.Element.prototype.scrollTo = () => {}
  window.HTMLElement.prototype.hasPointerCapture = () => false
  window.HTMLElement.prototype.setPointerCapture = () => {}
  window.HTMLElement.prototype.releasePointerCapture = () => {}
  window.HTMLCanvasElement.prototype.getContext = () => null
  // jsdom never loads images, so a component that waits for one to load would
  // only ever render its fallback.
  Object.defineProperties(window.HTMLImageElement.prototype, {
    complete: { configurable: true, get: () => true },
    naturalWidth: { configurable: true, get: () => 64 },
    naturalHeight: { configurable: true, get: () => 64 },
  })
  if (!window.PointerEvent) window.PointerEvent = globalThis.PointerEvent = window.MouseEvent
  if (!window.CSS) window.CSS = globalThis.CSS = {}
  window.CSS.supports ??= () => false
  globalThis.requestAnimationFrame = window.requestAnimationFrame.bind(window)
  globalThis.cancelAnimationFrame = window.cancelAnimationFrame.bind(window)
  globalThis.getComputedStyle = window.getComputedStyle.bind(window)
  globalThis.IS_REACT_ACT_ENVIRONMENT = true

  return window
}
