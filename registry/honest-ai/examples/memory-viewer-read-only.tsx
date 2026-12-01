import { MemoryViewer, type MemoryItem } from "@/registry/honest-ai/ai/memory-viewer"

const now = new Date("2026-11-26T15:00:00Z")

// Sample memories. The first one links to the page it came from.
const sampleMemories: MemoryItem[] = [
  {
    id: "r1",
    kind: "fact",
    content: "Text needs a contrast ratio of at least 4.5:1.",
    source: { label: "Accessibility guide", href: "/docs/accessibility" },
    createdAt: new Date("2026-11-02T09:00:00Z"),
    lastUsedAt: new Date("2026-11-25T09:00:00Z"),
    pinned: true,
  },
  {
    id: "r2",
    kind: "preference",
    content: "Wants copy in sentence case.",
    source: { label: "Landing page review" },
    createdAt: new Date("2026-11-12T09:00:00Z"),
    lastUsedAt: null,
  },
]

export default function MemoryViewerReadOnly() {
  return <MemoryViewer className="max-w-xl" memories={sampleMemories} now={now} labels={{ title: "Saved memory" }} />
}
