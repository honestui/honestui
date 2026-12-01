import { Toggle } from "@/registry/default/ui/toggle"

export default function ToggleStates() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Toggle>Off</Toggle>
      <Toggle defaultPressed>On</Toggle>
      <Toggle disabled>Disabled, off</Toggle>
      <Toggle disabled defaultPressed>
        Disabled, on
      </Toggle>
    </div>
  )
}
