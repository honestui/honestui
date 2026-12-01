import { AgentScreen } from "@/registry/honest-ai/ai/agent-screen"

/** No agents are connected. The captures are saved sample screenshots. */
export default function AgentScreenGridExample() {
  return (
    <div className="grid w-full max-w-2xl min-w-0 gap-[var(--hui-space-5)] sm:grid-cols-2">
      <AgentScreen
        title="Inventory agent's screen"
        src="/examples/inventory-orders.png"
        alt="An orders table in an inventory app."
      />
      <AgentScreen
        title="Import agent's screen"
        src="/examples/data-import.png"
        alt="A data import page with columns being matched."
      />
    </div>
  )
}
