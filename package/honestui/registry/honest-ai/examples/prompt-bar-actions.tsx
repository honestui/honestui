"use client"

import * as React from "react"
import { Globe as GlobeIcon } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import { ContextMeter } from "@/registry/honest-ai/ai/context-meter"
import { PromptBar } from "@/registry/honest-ai/ai/prompt-bar"

/** Nothing is searched or counted here. The switch is state, and the meter's figures are samples. */
export default function PromptBarActionsExample() {
  const [isSearchOn, setIsSearchOn] = React.useState(true)

  return (
    <div className="w-full max-w-lg min-w-0">
      <PromptBar
        placeholder={isSearchOn ? "Ask, and search the web…" : "Ask about the billing export…"}
        onSubmit={() => {}}
        actions={
          <>
            <ContextMeter used={84_200} limit={200_000} showPercent={false} />
            <Button
              variant={isSearchOn ? "secondary" : "ghost"}
              size="sm"
              aria-pressed={isSearchOn}
              onClick={() => setIsSearchOn(!isSearchOn)}
            >
              <GlobeIcon aria-hidden="true" />
              Web search
            </Button>
          </>
        }
      />
    </div>
  )
}
