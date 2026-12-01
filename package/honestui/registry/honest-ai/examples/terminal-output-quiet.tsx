import { TerminalOutput } from "@/registry/honest-ai/ai/terminal-output"

export default function TerminalOutputQuiet() {
  return (
    <div className="flex w-full max-w-2xl min-w-0 flex-col gap-[var(--hui-space-4)]">
      <TerminalOutput command="mkdir -p exports/2026-11" lines={[]} exitCode={0} duration={12} />
      <TerminalOutput
        command="git status --short"
        cwd="~/honest-app"
        lines={[{ text: " M lib/export.ts" }, { text: "?? lib/round.ts" }]}
        running={false}
      />
    </div>
  )
}
