import { AgentScreen } from "@/registry/honest-ai/ai/agent-screen"

/** No agents are connected. The captures are saved sample screenshots. */
export default function AgentScreenGridExample() {
  return (
    <div className="grid w-full max-w-2xl min-w-0 gap-[var(--hui-space-5)] sm:grid-cols-2">
      <AgentScreen
        title="Scheduling agent's screen"
        src="/landing/calendar.webp"
        alt="Weekly calendar with meetings and time set aside for focused work."
      />
      <AgentScreen
        title="Mail agent's screen"
        src="/landing/mail.webp"
        alt="Inbox with an open conversation about two cover photographs."
      />
    </div>
  )
}
