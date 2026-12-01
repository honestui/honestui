import { useId } from "react"

import { Label } from "@/registry/default/ui/label"
import { Textarea } from "@/registry/default/ui/textarea"

export default function TextareaAutogrow() {
  const id = useId()

  return (
    <div className="grid w-full max-w-80 gap-2">
      <Label htmlFor={id}>Reply</Label>
      <Textarea
        id={id}
        className="field-sizing-content max-h-48 min-h-16 resize-none"
        placeholder="Write a reply"
        defaultValue="Thanks for the quick turnaround. I left two comments on the pricing page, and the rest is ready to ship."
      />
    </div>
  )
}
