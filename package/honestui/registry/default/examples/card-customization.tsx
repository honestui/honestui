import { Card, CardHeader, CardTitle, CardDescription } from "@/registry/default/ui/card"

export default function CardCustomization() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      <Card className="rounded-none border-0 shadow-none">
        <CardHeader>
          <CardTitle>Square and flat</CardTitle>
          <CardDescription>No corners, border, or shadow.</CardDescription>
        </CardHeader>
      </Card>
      <Card variant="soft">
        <CardHeader>
          <CardTitle>Soft</CardTitle>
          <CardDescription>The standard soft variant, for comparison.</CardDescription>
        </CardHeader>
      </Card>
    </div>
  )
}
