import Link from "next/link"

import { Button } from "@/registry/default/ui/button"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardPanel,
  CardTitle,
} from "@/registry/default/ui/card"

export default function CardBillingPlan() {
  return (
    <Card className="w-full max-w-xs" variant="outline">
      <CardHeader>
        <CardTitle>Team plan</CardTitle>
        <CardDescription>25 seats, 20 GB of storage, and priority support.</CardDescription>
      </CardHeader>
      <CardPanel>
        <div className="text-3xl font-medium">
          $29
          <span className="text-sm font-normal text-muted-foreground">
            {" "}
            per seat each month
          </span>
        </div>
      </CardPanel>
      <CardFooter>
        <Button className="w-full" render={<Link href="/docs/saas/billing#change-plan" />}>
          Compare plans
        </Button>
      </CardFooter>
    </Card>
  )
}
