import { HuiElement, define, setAttr } from "./core"

/** The three asset sets, which are the folders of `dist/svg`. */
export type IconSet = "icons" | "logos" | "vectors"

const SETS: readonly string[] = ["icons", "logos", "vectors"]
const SVG_NAMESPACE = "http://www.w3.org/2000/svg"

// A classic script can read its own URL only while it first runs, so it is
// taken here. In a module this is null, and `import.meta.url` is used.
const scriptUrl =
  typeof document !== "undefined" && document.currentScript instanceof HTMLScriptElement ? document.currentScript.src : ""

let assetBase: string | null = null
let defaultBase: string | null = null

/** A base URL always ends with a slash, so file paths can be added to it. */
function directory(url: string): string {
  const resolved = new URL(url, document.baseURI).href
  return resolved.endsWith("/") ? resolved : `${resolved}/`
}

/**
 * Where the SVG files are when no base is set: the `svg` folder beside the
 * script. The package has `dist/elements.js`, `dist/elements.global.js`, and
 * `dist/elements/<name>.js`, with the files in `dist/svg/`, so the folder is
 * looked for beside `elements.js` or `elements/`, whichever the script URL
 * has. That holds on a CDN that serves the package files as they are. A URL
 * of another shape, as after bundling, gets `svg/` beside the script.
 */
function resolveDefaultBase(): string {
  // The classic build has no `import.meta`; the bundler leaves it empty.
  const moduleUrl: string | undefined = import.meta.url
  const source = moduleUrl || scriptUrl
  try {
    const url = new URL(source)
    url.search = ""
    url.hash = ""
    const packaged = /^(.*\/)elements(?:[./].*)?$/.exec(url.href)
    return packaged ? `${packaged[1]}svg/` : new URL("./svg/", url).href
  } catch {
    // No script URL (an inline script), or one that cannot have files beside
    // it (`blob:`, `data:`).
    return directory("svg/")
  }
}

/**
 * Set the folder the SVG files are loaded from, for every `<hui-icon>` that
 * has no `base` attribute. The folder holds `icons/`, `logos/`, and
 * `vectors/`, as `dist/svg` does. A relative URL is resolved against the
 * page. Pass `null` to go back to the default, the `svg` folder beside the
 * script. Icons already on the page load again from the new folder.
 */
export function setAssetBase(url: string | URL | null) {
  assetBase = url === null ? null : String(url)
  if (typeof document === "undefined") return
  for (const element of document.querySelectorAll("hui-icon")) element.requestSync()
}

/** The folder the SVG files are loaded from when an element sets no `base`. */
export function getAssetBase(): string {
  if (assetBase !== null) return directory(assetBase)
  return (defaultBase ??= resolveDefaultBase())
}

const REMOVED_ELEMENTS = new Set(["script", "foreignobject"])
const ANIMATIONS = new Set(["animate", "set", "animatetransform", "animatemotion"])

/**
 * Parse a response as one `<svg>` and take out everything that could run
 * code, because the base URL can point anywhere:
 *
 * - `<script>` and `<foreignObject>`, and any element that is not SVG, such
 *   as an HTML `<iframe>`;
 * - event handler attributes (`onload`, `onclick`);
 * - `href` values other than a reference to an id in the same file, which
 *   removes `javascript:` links, and animations of `href`.
 *
 * Throws if the text is not a well-formed SVG document.
 */
function parseSvg(text: string): SVGSVGElement {
  const parsed = new DOMParser().parseFromString(text, "image/svg+xml")
  const root = parsed.documentElement
  if (parsed.getElementsByTagName("parsererror").length || root.localName !== "svg" || root.namespaceURI !== SVG_NAMESPACE) {
    throw new Error("The response is not an SVG document.")
  }
  for (const element of [root, ...root.querySelectorAll("*")]) {
    const tag = element.localName.toLowerCase()
    const animatesLink = ANIMATIONS.has(tag) && /href$/i.test(element.getAttribute("attributeName") ?? "")
    if (element.namespaceURI !== SVG_NAMESPACE || REMOVED_ELEMENTS.has(tag) || animatesLink) {
      element.remove()
      continue
    }
    for (const attribute of [...element.attributes]) {
      const name = attribute.localName.toLowerCase()
      const unsafeLink = name === "href" && !attribute.value.trim().startsWith("#")
      if (name.startsWith("on") || unsafeLink) element.removeAttributeNode(attribute)
    }
  }
  return document.importNode(root, true) as Element as SVGSVGElement
}

/** One request per URL. Every element that shows the file gets a copy. */
const requests = new Map<string, Promise<SVGSVGElement>>()

function loadSvg(url: string): Promise<SVGSVGElement> {
  let request = requests.get(url)
  if (!request) {
    request = fetch(url).then(async (response) => {
      if (!response.ok) throw new Error(`The server answered ${response.status}.`)
      return parseSvg(await response.text())
    })
    requests.set(url, request)
    // A failure is not kept, so a later element can try the URL again.
    request.catch(() => {
      if (requests.get(url) === request) requests.delete(url)
    })
  }
  return request
}

/** `24` becomes `24px`; a CSS length is kept; anything else is no size. */
function toLength(value: string | null): string | null {
  const text = value?.trim()
  if (!text) return null
  if (/^(\d+\.?\d*|\.\d+)$/.test(text)) return `${text}px`
  return typeof CSS !== "undefined" && CSS.supports("width", text) ? text : null
}

/**
 * `<hui-icon>`: an icon, logo, or vector from the Honest UI sets, inlined
 * from its SVG file so that it takes the text color and can be styled.
 *
 * ```html
 * <hui-icon name="search"></hui-icon>
 * <hui-icon name="GitHub" set="logos" size="32" label="GitHub"></hui-icon>
 * ```
 *
 * Attributes:
 * - `name`: the asset's id, which is the file name in `dist/svg/<set>/`.
 * - `set`: `icons` (the default), `logos`, or `vectors`.
 * - `size`: a number of pixels or a CSS length such as `1em`. The default is
 *   24 pixels, the default `size` of the React components. It sets
 *   `--hui-icon-size`, which can also be set in CSS for a whole region.
 * - `stroke-width`: the stroke width of a line icon. The files have 1.
 * - `label`: the accessible name. With it the element is an image
 *   (`role="img"`); without it the element is hidden from assistive
 *   technology, as decoration is.
 * - `base`: the folder to load from, for this element. See `setAssetBase`.
 *
 * The file is requested once per page, however many elements show it. The
 * element keeps its box while the file loads. If it already contains an
 * `<svg>`, as when a server rendered the icon, that one is kept and nothing
 * is loaded until `name`, `set`, or `base` changes.
 *
 * Fires `load` when the icon is in place and `error` when the file is
 * missing or is not an SVG, with `event.detail.url`. Like the events of
 * `<img>`, they do not bubble.
 */
export class HuiIcon extends HuiElement {
  static observedAttributes = ["name", "set", "size", "stroke-width", "label", "base"]

  /** The `<svg>` in the element: one it inserted, or one the page provided. */
  #svg: SVGSVGElement | null = null
  /** Whether the element inserted `#svg`. */
  #owned = false
  /** The stroke width `#svg` came with, restored when `stroke-width` is removed. */
  #stroke: string | null = null
  /** The URL of the file `#svg` shows. */
  #shown: string | null = null
  #loading: string | null = null
  #failed: string | null = null
  #labelled = false
  #sized = false

  get name(): string | null {
    return this.getAttribute("name")
  }

  set name(next: string | null) {
    setAttr(this, "name", next)
  }

  get set(): IconSet {
    const value = this.getAttribute("set")
    return value !== null && SETS.includes(value) ? (value as IconSet) : "icons"
  }

  set set(next: IconSet) {
    setAttr(this, "set", next)
  }

  get size(): string | null {
    return this.getAttribute("size")
  }

  set size(next: string | number | null) {
    setAttr(this, "size", next)
  }

  get strokeWidth(): string | null {
    return this.getAttribute("stroke-width")
  }

  set strokeWidth(next: string | number | null) {
    setAttr(this, "stroke-width", next)
  }

  get label(): string | null {
    return this.getAttribute("label")
  }

  set label(next: string | null) {
    setAttr(this, "label", next)
  }

  get base(): string | null {
    return this.getAttribute("base")
  }

  set base(next: string | null) {
    setAttr(this, "base", next)
  }

  /** The URL of the file for the current `name`, `set`, and base. */
  get src(): string | null {
    const name = this.name?.trim()
    if (!name) return null
    const base = this.base
    try {
      return `${base !== null ? directory(base) : getAssetBase()}${this.set}/${encodeURIComponent(name)}.svg`
    } catch {
      // A `base` that is not a URL.
      return null
    }
  }

  protected teardown() {
    // A request that is still out is ignored when it returns. The next
    // connection asks again and gets the same response.
    this.#loading = null
    this.#failed = null
  }

  protected sync() {
    const size = toLength(this.size)
    if (size) this.style.setProperty("--hui-icon-size", size)
    else if (this.#sized) this.style.removeProperty("--hui-icon-size")
    this.#sized = size !== null

    // The host carries the name; the drawing inside is never announced.
    const label = this.label
    if (label) {
      setAttr(this, "role", "img")
      setAttr(this, "aria-label", label)
      setAttr(this, "aria-hidden", null)
    } else {
      if (this.#labelled) {
        setAttr(this, "role", null)
        setAttr(this, "aria-label", null)
      }
      // A name the page gave some other way is left to be read.
      if (!this.hasAttribute("aria-label") && !this.hasAttribute("aria-labelledby")) setAttr(this, "aria-hidden", "true")
    }
    this.#labelled = Boolean(label)

    const src = this.src
    const current = this.querySelector<SVGSVGElement>(":scope > svg")
    if (current !== this.#svg) {
      // The page put an `<svg>` here, or removed the one that was here. One
      // from the page stands for the current name, so nothing is loaded.
      this.#svg = current
      this.#owned = false
      this.#stroke = current?.getAttribute("stroke-width") ?? null
      this.#shown = current ? src : null
    }
    this.#applyStroke()

    if (!src) {
      if (this.#owned) this.#clear()
      return
    }
    if (src !== this.#shown && src !== this.#loading && src !== this.#failed) this.#load(src)
  }

  #applyStroke() {
    if (!this.#svg) return
    const width = this.strokeWidth
    if (width !== null) setAttr(this.#svg, "stroke-width", width)
    else if (this.#owned) setAttr(this.#svg, "stroke-width", this.#stroke)
  }

  #clear() {
    this.#svg?.remove()
    this.#svg = null
    this.#owned = false
    this.#shown = null
  }

  #load(url: string) {
    this.#loading = url
    this.#failed = null
    loadSvg(url).then(
      (svg) => {
        if (this.#loading !== url) return
        this.#loading = null
        const copy = svg.cloneNode(true) as SVGSVGElement
        if (this.#svg?.parentNode === this) this.#svg.replaceWith(copy)
        else this.append(copy)
        this.#svg = copy
        this.#owned = true
        this.#stroke = copy.getAttribute("stroke-width")
        this.#shown = url
        this.#applyStroke()
        this.#notify("load", url)
      },
      () => {
        if (this.#loading !== url) return
        this.#loading = null
        this.#failed = url
        // The icon of a previous name must not stay under the new one.
        this.#clear()
        this.#notify("error", url)
      }
    )
  }

  /**
   * `load` and `error` do not bubble, unlike the events `emit()` sends. A
   * bubbling `error` would reach `window`, where pages listen for script
   * errors.
   */
  #notify(type: "load" | "error", url: string) {
    this.dispatchEvent(new CustomEvent(type, { detail: { url } }))
  }
}

define("hui-icon", HuiIcon)

declare global {
  interface HTMLElementTagNameMap {
    "hui-icon": HuiIcon
  }
}
