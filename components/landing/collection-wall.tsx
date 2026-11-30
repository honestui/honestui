"use client"

import dynamic from "next/dynamic"
import Image from "next/image"
import { useState } from "react"
import {
  Anchor, Archive, Award, Bell, Bookmark, Box, Calendar, Camera, Cloud, Compass, Cpu, Database,
  Feather, Flag, Flame, Folder, Gift, Globe, Headphones, Heart, Key, Layers, Leaf, Lightbulb,
  Lock, Mail, Map, Mic, Moon, Music, Package, Palette, Pen, Plane, Puzzle, Rocket, Scissors,
  Search, Send, Shield, Smile, Star, Sun, Tag, Ticket, Trophy, Umbrella, Upload,
} from "honestui/icons"

import { IntentLink } from "@/components/landing/intent-link"
import styles from "@/components/landing/landing.module.css"
import { Late } from "@/components/landing/late"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"

const LandingAreaChart = dynamic(() => import("@/components/landing-area-chart"), { ssr: false })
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

const ICONS = [
  Anchor, Archive, Award, Bell, Bookmark, Box, Calendar, Camera, Cloud, Compass, Cpu, Database,
  Feather, Flag, Flame, Folder, Gift, Globe, Headphones, Heart, Key, Layers, Leaf, Lightbulb,
  Lock, Mail, Map, Mic, Moon, Music, Package, Palette, Pen, Plane, Puzzle, Rocket, Scissors,
  Search, Send, Shield, Smile, Star, Sun, Tag, Ticket, Trophy, Umbrella, Upload,
]

function Shot({ id }: { id: string }) {
  return (
    <div className={styles.shot}>
      {(["", "-dark"] as const).map((suffix) => (
        <Image
          alt=""
          className={suffix ? "hidden dark:block" : "dark:hidden"}
          height={850}
          key={suffix}
          sizes="900px"
          src={`/landing/${id}${suffix}.webp`}
          width={1360}
        />
      ))}
    </div>
  )
}

function Ticker() {
  const [value, setValue] = useState(847)
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex h-[1.1em] items-center text-[112px] font-medium tracking-[-0.04em]">
        <NumberTicker value={value} />
      </div>
      <Button onClick={() => setValue((current) => current + 128)} variant="outline">
        Add 128
      </Button>
    </div>
  )
}

function Parts() {
  return (
    <div className="flex w-full max-w-80 flex-col gap-6 xl:[zoom:1.3]">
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
      <Slider defaultValue={62} getAriaLabel={() => "Volume"} />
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
      return <Shot id="workspace-settings" />
    case "ai":
      return (
        <div className="w-full max-w-sm">
          <Late>{() => <Plan />}</Late>
        </div>
      )
    case "marketing":
      return <Shot id="recto" />
    case "charts":
      return (
        <div className="flex size-full flex-col">
          <p className="text-sm text-[var(--hui-color-foreground-base-secondary)]">Bike rentals in July, sample data</p>
          <p className="mt-1 text-[44px] leading-none font-medium tracking-[-0.045em] tabular-nums">5,062</p>
          <div className="mt-6 min-h-0 flex-1">
            <Late>{() => <LandingAreaChart />}</Late>
          </div>
        </div>
      )
    case "animated":
      return <Ticker />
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
      return (
        <Late>
          {() => (
            <div aria-hidden="true" className={styles.iconGrid}>
              {ICONS.map((Icon, index) => (
                <Icon key={index} />
              ))}
            </div>
          )}
        </Late>
      )
  }
}

/** Every collection, each shown by a working piece of itself. */
export function CollectionWall({ collections }: { collections: Collection[] }) {
  return (
    <ul className={styles.wall}>
      {collections.map((collection) => (
        <li data-tile={collection.id} key={collection.id}>
          <div className={styles.tileStage}>
            <Specimen id={collection.id} />
          </div>
          <IntentLink className={styles.tileLink} href={collection.href}>
            <h3>{collection.name}</h3>
            <span className={styles.tileCount}>{collection.count}</span>
            <p>{collection.description}</p>
          </IntentLink>
        </li>
      ))}
    </ul>
  )
}
