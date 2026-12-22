import Link from "next/link"

import { Button } from "@/registry/default/ui/button"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardPanel,
  CardTitle,
} from "@/registry/default/ui/card"

const details = [
  ["Plan", "Team, billed monthly"],
  ["Seats", "18 of 25 used"],
  ["Next invoice", "June 1, $522.00"],
] as const

export default function CardWithBorders() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="border-b">
        <CardTitle>Billing</CardTitle>
        <CardDescription>Northwind workspace</CardDescription>
        <CardAction>
          <Button variant="outline" size="sm" render={<Link href="/docs/saas/billing#change-plan" />}>
            Plans
          </Button>
        </CardAction>
      </CardHeader>
      <CardPanel>
        <dl className="grid gap-3 text-sm">
          {details.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="text-end tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </CardPanel>
      <CardFooter className="justify-end gap-2 border-t">
        <Button variant="ghost" render={<Link href="/docs/saas/billing#invoice-history" />}>
          Invoices
        </Button>
        <Button render={<Link href="/docs/saas/billing#billing-overview" />}>
          Add seats
        </Button>
      </CardFooter>
    </Card>
  )
}
