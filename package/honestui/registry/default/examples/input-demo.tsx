import { useId } from "react"

import { Input } from "@/registry/default/ui/input"
import { Label } from "@/registry/default/ui/label"

export default function InputDemo() {
  const id = useId()

  return (
    <div className="grid w-full max-w-64 gap-2">
      <Label htmlFor={id}>Email address</Label>
      <Input id={id} type="email" placeholder="ada@example.com" />
    </div>
  )
}
