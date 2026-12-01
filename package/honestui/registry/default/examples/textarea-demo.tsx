import { useId } from "react"

import { Label } from "@/registry/default/ui/label"
import { Textarea } from "@/registry/default/ui/textarea"

export default function TextareaDemo() {
  const id = useId()

  return (
    <div className="grid w-full max-w-80 gap-2">
      <Label htmlFor={id}>Project description</Label>
      <Textarea
        id={id}
        rows={4}
        placeholder="What is this project for, and who is it for?"
      />
    </div>
  )
}
