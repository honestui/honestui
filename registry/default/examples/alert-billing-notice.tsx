import Link from "next/link"
import { CreditCard as CreditCardIcon } from "honestui/icons"

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/registry/default/ui/alert"
import { Button } from "@/registry/default/ui/button"

export default function AlertBillingNotice() {
  return (
    <Alert variant="warning" className="max-w-lg">
      <CreditCardIcon aria-hidden="true" />
      <AlertTitle>Payment method expires soon</AlertTitle>
      <AlertDescription>
        Update the card on file before June 14 to keep automations running.
      </AlertDescription>
      <AlertAction>
        <Button size="sm" variant="outline" render={<Link href="/docs/saas/billing#billing-overview" />}>
          Update card
        </Button>
      </AlertAction>
    </Alert>
  )
}
