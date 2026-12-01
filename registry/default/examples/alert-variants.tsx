import {
  Bell as BellIcon,
  CircleAlert as CircleAlertIcon,
  CircleCheck as CircleCheckIcon,
  Info as InfoIcon,
  TriangleAlert as TriangleAlertIcon,
} from "honestui/icons"

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/registry/default/ui/alert"

export default function AlertVariants() {
  return (
    <div className="grid w-full max-w-lg gap-3">
      <Alert>
        <BellIcon aria-hidden="true" />
        <AlertTitle>Default</AlertTitle>
        <AlertDescription>
          Invoices are sent on the first day of each month.
        </AlertDescription>
      </Alert>
      <Alert variant="info">
        <InfoIcon aria-hidden="true" />
        <AlertTitle>Info</AlertTitle>
        <AlertDescription>
          Use the billing address on your card to avoid a declined payment.
        </AlertDescription>
      </Alert>
      <Alert variant="success">
        <CircleCheckIcon aria-hidden="true" />
        <AlertTitle>Success</AlertTitle>
        <AlertDescription>
          Your new card is saved and will be used for the next invoice.
        </AlertDescription>
      </Alert>
      <Alert variant="warning">
        <TriangleAlertIcon aria-hidden="true" />
        <AlertTitle>Warning</AlertTitle>
        <AlertDescription>
          You have used 90% of this month&apos;s exports.
        </AlertDescription>
      </Alert>
      <Alert variant="error">
        <CircleAlertIcon aria-hidden="true" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          Your last payment was declined. Add another card to continue.
        </AlertDescription>
      </Alert>
    </div>
  )
}
