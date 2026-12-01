import { Textarea } from "@/registry/default/ui/textarea"

export default function TextareaSizes() {
  return (
    <div className="grid w-full max-w-xl gap-4 sm:grid-cols-3">
      <Textarea aria-label="Large note" placeholder="Large (default)" />
      <Textarea aria-label="Small note" size="sm" placeholder="Small" />
      <Textarea
        aria-label="Borderless note"
        variant="borderless"
        placeholder="Borderless"
      />
    </div>
  )
}
