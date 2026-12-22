import { ScrollArea } from "@/registry/default/ui/scroll-area"

import { fixture } from "../fixture"

// jsdom has no layout, so the scrollbars only mount once the viewport reports overflow.
function overflow(content: HTMLElement | null) {
  const viewport = content?.parentElement
  if (!viewport) return
  const sizes = { clientWidth: 240, clientHeight: 120, scrollWidth: 480, scrollHeight: 360 }
  for (const [key, value] of Object.entries(sizes)) Object.defineProperty(viewport, key, { value, configurable: true })
}

export default fixture({
  name: "scroll-area",
  element: "hui-scroll-area",
  parts: {
    "div:has(> [data-slot=scroll-area-viewport])": "scroll-area",
  },
  axes: {
    fade: [false, true],
  },
  render: ({ fade }) => (
    <ScrollArea fade={fade as boolean} orientation="both" style={{ height: 120 }}>
      <p ref={overflow}>Release notes for every version since the first public build.</p>
    </ScrollArea>
  ),
})
