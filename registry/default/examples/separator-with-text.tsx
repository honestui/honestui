import { Button } from "@/registry/default/ui/button"
import { Separator } from "@/registry/default/ui/separator"

export default function SeparatorWithText() {
  return (
    <div className="grid w-full max-w-64 gap-4">
      <Button className="w-full">Continue with email</Button>
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <Separator className="flex-1" role="presentation" />
        or
        <Separator className="flex-1" role="presentation" />
      </div>
      <Button variant="outline" className="w-full">Continue with SSO</Button>
    </div>
  )
}
