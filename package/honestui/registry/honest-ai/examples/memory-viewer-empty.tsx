import { MemoryViewer } from "@/registry/honest-ai/ai/memory-viewer"

export default function MemoryViewerEmpty() {
  return <MemoryViewer className="max-w-xl" memories={[]} labels={{ title: "Personal memory" }} />
}
