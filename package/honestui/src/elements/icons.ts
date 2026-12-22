/**
 * The few icons the elements draw themselves: a close mark, chevrons, and a
 * check. They are the same paths the React components import from
 * `honestui/icons`, so markup built by an element matches the React render.
 */
const PATHS = {
  x: ["M18 6 6 18", "m6 6 12 12"],
  check: ["M20 6 9 17l-5-5"],
  "chevron-down": ["m6 9 6 6 6-6"],
  "chevron-up": ["m18 15-6-6-6 6"],
  "chevron-left": ["m15 18-6-6 6-6"],
  "chevron-right": ["m9 18 6-6-6-6"],
  play: ["M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"],
  pause: ["M15 3h3a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z", "M6 3h3a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"],
  minus: ["M5 12h14"],
  plus: ["M5 12h14", "M12 5v14"],
  search: ["m21 21-4.34-4.34", "M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0"],
} as const

export type IconName = keyof typeof PATHS

const NAMESPACE = "http://www.w3.org/2000/svg"

/** Create an icon. `partName` becomes its `hui-` class when given. */
export function icon(name: IconName, partName?: string, strokeWidth = 1): SVGSVGElement {
  const svg = document.createElementNS(NAMESPACE, "svg")
  const attributes: Record<string, string> = {
    width: "24",
    height: "24",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "stroke-width": String(strokeWidth),
    "aria-hidden": "true",
  }
  for (const [key, value] of Object.entries(attributes)) svg.setAttribute(key, value)
  if (partName) svg.setAttribute("class", `hui-${partName}`)
  for (const d of PATHS[name]) {
    const path = document.createElementNS(NAMESPACE, "path")
    path.setAttribute("d", d)
    svg.append(path)
  }
  return svg
}
