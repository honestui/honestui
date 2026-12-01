"use client"

import * as React from "react"

import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/registry/default/ui/field"
import { OTPField } from "@/registry/default/ui/otp-field"
import { Spinner } from "@/registry/default/ui/spinner"

export default function OTPFieldAutoVerify() {
  const [status, setStatus] = React.useState<"idle" | "checking" | "done">("idle")

  // Stands in for the request that checks the code.
  React.useEffect(() => {
    if (status !== "checking") return
    const timer = setTimeout(() => setStatus("done"), 1200)
    return () => clearTimeout(timer)
  }, [status])

  return (
    <Field name="signInCode" className="w-fit">
      <FieldLabel>Sign-in code</FieldLabel>
      <OTPField
        length={6}
        readOnly={status !== "idle"}
        onValueComplete={() => setStatus("checking")}
      />
      <FieldDescription aria-live="polite" className="flex items-center gap-2">
        {status === "checking" ? (
          <>
            <Spinner decorative size="sm" />
            Checking your code
          </>
        ) : status === "done" ? (
          "Code accepted. You’re signed in."
        ) : (
          "Type any 6 digits. The check starts on the last one."
        )}
      </FieldDescription>
    </Field>
  )
}
