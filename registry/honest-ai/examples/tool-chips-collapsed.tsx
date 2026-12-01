import { ToolChips } from "@/registry/honest-ai/ai/tool-chips"

// Sample run in plain language, with no code.
export default function ToolChipsCollapsedExample() {
  return (
    <div className="flex w-full max-w-[32rem] min-w-0 flex-col gap-[var(--hui-space-4)]">
      <p className="m-0 [font-size:var(--hui-font-size-regular)] [line-height:20px]">
        Maya is free on Thursday at 2:00 PM. I have held the time and drafted an invitation.
      </p>
      <ToolChips
        defaultOpen={false}
        summary="Checked 2 calendars and wrote 1 draft"
        calls={[
          { id: "maya", label: "Checked calendar", detail: "Maya Chen", output: [{ text: "Free Thursday from 1:30 PM to 4:00 PM." }] },
          { id: "room", label: "Checked calendar", detail: "Harbor meeting room" },
          { id: "draft", label: "Wrote invitation", detail: "Not sent" },
        ]}
      />
    </div>
  )
}
