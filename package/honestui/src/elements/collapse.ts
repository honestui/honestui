/**
 * Opens and closes a panel by animating its height, for Accordion and
 * Collapsible. It does what Base UI's Panel does: the panel's height is a CSS
 * variable, a pixel value while the panel moves and `auto` at rest, and the
 * stylesheet describes the closed end of the transition under
 * `[data-starting-style]` and `[data-ending-style]`.
 */
import { setFlag, settled } from "./core"

// The latest open or close of each panel. An older one that is still waiting
// for its transition stops when it sees it has been replaced.
const runs = new WeakMap<HTMLElement, symbol>()

/** Show a panel. `variable` is the height variable, such as `--accordion-panel-height`. */
export async function expandPanel(panel: HTMLElement, variable: string, animate = true): Promise<void> {
  const run = Symbol("expand")
  runs.set(panel, run)
  const closing = panel.hasAttribute("data-ending-style")
  panel.hidden = false
  setFlag(panel, "data-open", true)
  setFlag(panel, "data-closed", false)
  if (!animate) {
    panel.removeAttribute("data-ending-style")
    panel.style.setProperty(variable, "auto")
    return
  }
  if (closing) {
    // Turn around from wherever the close has got to.
    panel.removeAttribute("data-ending-style")
  } else {
    panel.setAttribute("data-starting-style", "")
  }
  panel.style.setProperty(variable, `${panel.scrollHeight}px`)
  // Read a layout value so the browser commits the starting height.
  void panel.offsetHeight
  panel.removeAttribute("data-starting-style")
  await settled([panel])
  if (runs.get(panel) !== run) return
  // At rest the panel follows its content.
  panel.style.setProperty(variable, "auto")
}

/** Hide a panel. It is `hidden` once the transition has finished. */
export async function collapsePanel(panel: HTMLElement, variable: string, animate = true): Promise<void> {
  const run = Symbol("collapse")
  runs.set(panel, run)
  setFlag(panel, "data-open", false)
  setFlag(panel, "data-closed", true)
  panel.removeAttribute("data-starting-style")
  if (animate && !panel.hidden) {
    // A height of `auto` cannot be animated, so start from the measured one.
    panel.style.setProperty(variable, `${panel.offsetHeight}px`)
    void panel.offsetHeight
    panel.setAttribute("data-ending-style", "")
    await settled([panel])
    if (runs.get(panel) !== run) return
  }
  panel.hidden = true
  panel.removeAttribute("data-ending-style")
}
