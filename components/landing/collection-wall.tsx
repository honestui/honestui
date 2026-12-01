"use client"

import dynamic from "next/dynamic"
import { useEffect, useState } from "react"
import { ArrowUp, Heart, Search, Sparkles } from "honestui/icons"

import { IntentLink } from "@/components/landing/intent-link"
import styles from "@/components/landing/landing.module.css"
import { Late } from "@/components/landing/late"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"

const LandingBarChart = dynamic(() => import("@/components/landing/landing-bar-chart"), { ssr: false })
const IconDrift = dynamic(() => import("@/components/landing/icon-drift"), { ssr: false })
const Plan = dynamic(() => import("@/registry/honest-ai/examples/plan-demo"), { ssr: false })
const Silk = dynamic(() => import("@/registry/default/shaders/silk"), { ssr: false })
const NumberTicker = dynamic(
  () => import("@/registry/default/animated/number-ticker").then((module) => module.NumberTicker),
  { ssr: false },
)

export type Collection = {
  id: "components" | "product" | "ai" | "marketing" | "charts" | "animated" | "shaders" | "icons"
  name: string
  description: string
  count: string
  href: string
}

const ScheduleBuilder = dynamic(() => import("@/registry/default/examples/schedule-builder-demo"), { ssr: false })
const Pricing = dynamic(
  () => import("@/registry/default/marketing/blocks/pricing-usage").then((module) => module.PricingUsage),
  { ssr: false },
)

const WORDS = ["roll.", "blur.", "scramble.", "spring."]
const WordRotate = dynamic(
  () => import("@/registry/default/animated/word-rotate").then((module) => module.WordRotate),
  { ssr: false },
)
const Dock = dynamic(() => import("@/registry/default/animated/dock").then((module) => module.Dock), { ssr: false })
const DockItem = dynamic(() => import("@/registry/default/animated/dock").then((module) => module.DockItem), { ssr: false })

const DOCK = [
  { label: "Search", icon: Search },
  { label: "Like", icon: Heart },
  { label: "Send", icon: ArrowUp },
  { label: "Suggest", icon: Sparkles },
]

/** Three pieces at once: words that turn over, digits that roll, and a dock. */
function Motion({ visible }: { visible: boolean }) {
  const [value, setValue] = useState(847)
  const [active, setActive] = useState("Like")

  useEffect(() => {
    if (!visible || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const interval = window.setInterval(() => setValue((current) => current + 128), 3200)
    return () => window.clearInterval(interval)
  }, [visible])

  return (
    <div className={styles.motion}>
      <p>
        Make it <WordRotate paused={!visible} words={WORDS} />
      </p>
      <div>
        <NumberTicker value={value} />
      </div>
      <Dock>
        {DOCK.map(({ label, icon: Icon }) => (
          <DockItem
            active={active === label}
            aria-label={label}
            key={label}
            onClick={() => {
              setActive(label)
              setValue((current) => current + 128)
            }}
          >
            <Icon aria-hidden="true" className="size-4" />
          </DockItem>
        ))}
      </Dock>
    </div>
  )
}

function Parts() {
  return (
    <div className="flex w-full max-w-80 flex-col gap-6 xl:[zoom:1.15]">
      <div className="flex flex-wrap gap-2">
        <Button>Deploy</Button>
        <Button variant="accent">Upgrade</Button>
        <Button variant="outline">Preview</Button>
      </div>
      <Input aria-label="Workspace name" defaultValue="acme-dashboard" />
      <div className="flex items-center justify-between text-sm">
        <label className="flex items-center gap-3">
          <Checkbox defaultChecked /> Weekly digest
        </label>
        <Switch aria-label="Email alerts" defaultChecked />
      </div>
      <div className="-mx-2.5">
        <Slider defaultValue={62} getAriaLabel={() => "Volume"} />
      </div>
      <div className="flex gap-2">
        <Badge>Live</Badge>
        <Badge variant="success">Passing</Badge>
        <Badge variant="warning">Review</Badge>
      </div>
    </div>
  )
}

function Specimen({ id }: { id: Collection["id"] }) {
  switch (id) {
    case "components":
      return <Parts />
    case "product":
      return (
        <div className={styles.schedule}>
          <Late>{() => <ScheduleBuilder />}</Late>
        </div>
      )
    case "ai":
      return (
        <div className="w-full max-w-sm">
          <Late>{() => <Plan />}</Late>
        </div>
      )
    case "marketing":
      return (
        <div className={styles.pricing}>
          <Late>{() => <Pricing description={null} title="Pay for what you use." />}</Late>
        </div>
      )
    case "charts":
      return (
        <div className="flex size-full flex-col">
          <p className="text-sm text-[var(--hui-color-foreground-base-secondary)]">
            Monthly orders, sample data.
          </p>
          <div className="mt-4 min-h-0 flex-1">
            <Late>{() => <LandingBarChart />}</Late>
          </div>
        </div>
      )
    case "animated":
      return <Late>{(visible) => <Motion visible={visible} />}</Late>
    case "shaders":
      return (
        <Late>
          {(visible) => (
            <Silk
              className="absolute inset-0"
              color="var(--sea)"
              paused={!visible}
              secondaryColor="color-mix(in srgb, var(--sea) 45%, #000)"
            />
          )}
        </Late>
      )
    case "icons":
      return <Late>{() => <IconDrift />}</Late>
  }
}

/** Every collection, each shown by a working piece of itself. */
export function CollectionWall({ collections }: { collections: Collection[] }) {
  return (
    <ul className={styles.wall}>
      {collections.map((collection) => (
        <li data-tile={collection.id} key={collection.id}>
          <IntentLink className={styles.tileLink} href={collection.href}>
            <h3>{collection.name}</h3>
            <span className={styles.tileCount}>{collection.count}</span>
            <p>{collection.description}</p>
          </IntentLink>
          <div className={styles.tileStage}>
            <Specimen id={collection.id} />
          </div>
        </li>
      ))}
    </ul>
  )
}
