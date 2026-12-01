import { CircleAlert as CircleAlertIcon } from "honestui/icons"

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/registry/default/ui/alert"

export default function AlertErrorList() {
  return (
    <Alert variant="error" className="max-w-lg">
      <CircleAlertIcon aria-hidden="true" />
      <AlertTitle>Fix 3 fields before saving</AlertTitle>
      <AlertDescription>
        <ul className="list-disc space-y-1 ps-4">
          <li>Enter the company name.</li>
          <li>Enter a billing email that includes an @.</li>
          <li>Enter a postal code with 5 digits.</li>
        </ul>
      </AlertDescription>
    </Alert>
  )
}
