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

import { fixture, use } from "../fixture"

export default fixture({
  name: "card",
  axes: {
    variant: ["default", "soft", "mixed", "outline"],
    size: ["default", "sm"],
  },
  render: ({ variant, size }) => (
    <Card variant={variant as never} size={size as never}>
      <CardHeader>
        <CardTitle>Team plan</CardTitle>
        <CardDescription>Billed monthly for each active member.</CardDescription>
        <CardAction>
          <Button {...use("button", { variant: "outline", size: "sm" })}>Change plan</Button>
        </CardAction>
      </CardHeader>
      <CardPanel>12 of 20 seats are in use.</CardPanel>
      <CardFooter>Next invoice on March 1.</CardFooter>
    </Card>
  ),
})
