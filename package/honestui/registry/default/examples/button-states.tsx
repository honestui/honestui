import { Check as CheckIcon } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"

const variants = ["default", "outline", "ghost"] as const
const states = ["Ready", "Disabled", "Loading"] as const

export default function ButtonStates() {
  return (
    <div className="@container/states flex w-full justify-center">
      <div className="flex max-w-full flex-wrap justify-center gap-x-1 gap-y-4 @[15rem]/states:gap-x-3 @[22rem]/states:gap-x-6">
        {states.map((state) => (
          <div key={state} role="group" aria-label={state} className="grid justify-items-center gap-3">
            <span className="text-xs text-muted-foreground">{state}</span>
            {variants.map((variant) => (
              <Button
                key={variant}
                className="@max-[15rem]/states:gap-1 @max-[20rem]/states:px-1.5"
                variant={variant}
                disabled={state === "Disabled"}
                loading={state === "Loading"}
              >
                <CheckIcon aria-hidden="true" />
                Save
              </Button>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
