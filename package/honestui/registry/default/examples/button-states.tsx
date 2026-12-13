import { LoaderCircle as LoaderCircleIcon } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"

const variants = ["default", "outline", "ghost"] as const

export default function ButtonStates() {
  return (
    <div className="grid grid-cols-[repeat(3,auto)] items-center gap-x-2 gap-y-3 sm:gap-x-6 text-xs text-muted-foreground">
      <span>Ready</span>
      <span>Disabled</span>
      <span>Loading</span>
      {variants.map((variant) => [
        <Button key={`${variant}-ready`} variant={variant}>
          Publish
        </Button>,
        <Button key={`${variant}-disabled`} variant={variant} disabled>
          Publish
        </Button>,
        <Button
          key={`${variant}-loading`}
          variant={variant}
          disabled
          aria-busy="true"
        >
          <LoaderCircleIcon
            aria-hidden="true"
            className="motion-safe:animate-spin"
          />
          Publish
        </Button>,
      ])}
    </div>
  )
}
