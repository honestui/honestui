"use client"

import { Check, Copy } from "honestui/icons"
import { useTheme } from "next-themes"
import dynamic from "next/dynamic"
import { useEffect, useState } from "react"

import { GithubIcon } from "@/assets/icons"
import styles from "@/components/landing/landing.module.css"
import { Late } from "@/components/landing/late"
import { ACCENTS, DENSITIES, GRAYS, radiusVariables, type ThemeState, useMounted, useThemeScope } from "@/components/landing/theme-scope"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardFooter, CardHeader, CardPanel, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"

const LandingAreaChart = dynamic(() => import("@/components/landing-area-chart"), { ssr: false })

function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly { value: T; label: string; swatch?: string }[]
  value: T
  onChange: (value: T) => void
}) {
  return (
    <fieldset className={styles.choice}>
      <legend>{label}</legend>
      <div>
        {options.map((option) => (
          <label data-checked={value === option.value || undefined} key={option.value}>
            <input
              checked={value === option.value}
              className="sr-only"
              name={label}
              onChange={() => onChange(option.value)}
              type="radio"
              value={option.value}
            />
            {option.swatch ? (
              <span aria-hidden="true" className={styles.swatch} style={{ background: option.swatch }} />
            ) : null}
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** Props for the root element, as valid JSX. Radius changes every step of the scale. */
function themeAttributes(state: ThemeState) {
  const radii = radiusVariables(state.radius)
  return [
    state.accent !== "indigo" && `data-accent-color="${state.accent}"`,
    state.gray !== "gray" && `data-gray-color="${state.gray}"`,
    state.density !== "default" && `data-density="${state.density}"`,
    state.radius !== 1 &&
      `style={{ ${Object.entries(radii)
        .map(([name, value]) => `"${name}": "${value}"`)
        .join(", ")} } as React.CSSProperties}`,
  ].filter((attribute) => attribute !== false)
}

function ThemeBar() {
  const { state, set, reset, isDefault } = useThemeScope()
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useMounted()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timeout = window.setTimeout(() => setCopied(false), 1800)
    return () => window.clearTimeout(timeout)
  }, [copied])

  const attributes = themeAttributes(state)

  return (
    <div aria-label="Theme for this page" className={styles.themeBar} role="group">
      <div className={styles.themeControls}>
        <Choice
          label="Accent"
          onChange={(accent) => set({ accent })}
          options={ACCENTS.map((accent) =>
            accent.value === "indigo" ? { ...accent, label: "Blue", swatch: "#2563ff" } : accent,
          )}
          value={state.accent}
        />
        <Choice label="Neutral" onChange={(gray) => set({ gray })} options={GRAYS} value={state.gray} />
        <Choice
          label="Density"
          onChange={(density) => set({ density })}
          options={DENSITIES.map((value) => ({
            value,
            label: value[0].toUpperCase() + value.slice(1),
          }))}
          value={state.density}
        />
        <div className={styles.themeSlider}>
          <span>Radius</span>
          <Slider
            getAriaLabel={() => "Radius"}
            getAriaValueText={(_, value) => `${value.toFixed(2)} times`}
            max={2}
            min={0}
            onValueChange={(value) => set({ radius: Array.isArray(value) ? value[0] : value })}
            size="small"
            step={0.05}
            value={state.radius}
          />
        </div>
        <label className={styles.themeSwitch}>
          <span>Dark mode</span>
          <Switch
            checked={mounted && resolvedTheme === "dark"}
            onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
          />
        </label>
      </div>
      <div className={styles.themeCode}>
        {isDefault ? (
          <p>Change a setting to get its code.</p>
        ) : (
          <>
            <span>app/layout.tsx</span>
            <code aria-label="Attributes for the root element" role="region" tabIndex={0}>
              {attributes.join(" ")}
            </code>
          </>
        )}
        <button
          aria-label="Copy attributes"
          disabled={isDefault}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(attributes.join("\n"))
              setCopied(true)
            } catch {
              // Clipboard access can be denied; the snippet stays selectable.
            }
          }}
          type="button"
        >
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        </button>
        <button className={styles.themeReset} disabled={isDefault} onClick={reset} type="button">
          Reset
        </button>
        <span className="sr-only" role="status">
          {copied ? "Copied" : ""}
        </span>
      </div>
    </div>
  )
}

function SignUp() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h3>Sign up</h3>
        </CardTitle>
        <CardDescription>Create an account to start your first workspace.</CardDescription>
      </CardHeader>
      <CardPanel className="flex flex-col gap-4">
        <Button className="w-full" variant="outline">
          <GithubIcon aria-hidden="true" />
          Continue with GitHub
        </Button>
        <div className="flex flex-col gap-2">
          <Label htmlFor="landing-email">Email</Label>
          <Input autoComplete="off" id="landing-email" placeholder="you@example.com" type="email" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="landing-password">Password</Label>
          <Input autoComplete="off" id="landing-password" placeholder="Enter your password" type="password" />
        </div>
      </CardPanel>
      <CardFooter>
        <Button className="w-full" variant="accent">
          Create account
        </Button>
      </CardFooter>
    </Card>
  )
}

const MEMBERS = [
  { name: "Ines Duarte", initials: "ID", role: "Owner" },
  { name: "Tomás Aller", initials: "TA", role: "Editor" },
  { name: "Priya Nair", initials: "PN", role: "Viewer" },
]

function Members() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h3>Members</h3>
        </CardTitle>
        <CardDescription>People with access to this workspace.</CardDescription>
      </CardHeader>
      <CardPanel className="flex flex-col gap-4">
        {MEMBERS.map((member) => (
          <div className="flex items-center gap-3 text-sm" key={member.name}>
            <Avatar>
              <AvatarFallback>{member.initials}</AvatarFallback>
            </Avatar>
            <span className="min-w-0 flex-1 truncate">{member.name}</span>
            <Badge variant={member.role === "Owner" ? "default" : "secondary"}>{member.role}</Badge>
          </div>
        ))}
      </CardPanel>
      <CardFooter>
        <Button className="w-full" variant="outline">
          Invite people
        </Button>
      </CardFooter>
    </Card>
  )
}

const NOTICES = [
  { label: "Component updates", checked: true },
  { label: "New collections", checked: true },
  { label: "Release notes", checked: false },
]

function Notifications() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h3>Notifications</h3>
        </CardTitle>
        <CardDescription>Choose what you hear about.</CardDescription>
      </CardHeader>
      <CardPanel className="flex flex-col gap-4">
        {NOTICES.map((notice) => (
          <label className="flex items-center justify-between gap-4 text-sm" key={notice.label}>
            {notice.label}
            <Switch defaultChecked={notice.checked} />
          </label>
        ))}
      </CardPanel>
    </Card>
  )
}

function Rentals() {
  return (
    <Card data-grow="">
      <CardHeader>
        <CardTitle>
          <h3>Bike rentals</h3>
        </CardTitle>
        <CardDescription>Sample monthly data.</CardDescription>
      </CardHeader>
      <CardPanel className="min-h-0 flex-1">
        <div className="h-full min-h-44">
          <Late>{() => <LandingAreaChart />}</Late>
        </div>
      </CardPanel>
    </Card>
  )
}

function Storage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h3>Storage</h3>
        </CardTitle>
        <CardDescription>6.4 of 10 GB used.</CardDescription>
      </CardHeader>
      <CardPanel className="flex flex-col gap-4">
        <Progress aria-label="Storage used" value={64} />
        <div className="flex justify-between text-sm text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
          <span>Files 4.1 GB</span>
          <span>Backups 2.3 GB</span>
        </div>
      </CardPanel>
    </Card>
  )
}

const TASKS = ["Write the changelog", "Check keyboard focus", "Tag the release"]

function Launch() {
  const [done, setDone] = useState(() => TASKS.slice(0, 2))
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h3>Launch checklist</h3>
        </CardTitle>
        <CardDescription>
          {done.length} of {TASKS.length} done.
        </CardDescription>
      </CardHeader>
      <CardPanel className="flex flex-col gap-4">
        <Progress aria-label="Launch checklist" value={(done.length / TASKS.length) * 100} />
        {TASKS.map((task) => (
          <label className="flex items-center gap-3 text-sm" key={task}>
            <Checkbox
              checked={done.includes(task)}
              onCheckedChange={(checked) =>
                setDone((current) => (checked ? [...current, task] : current.filter((value) => value !== task)))
              }
            />{" "}
            {task}
          </label>
        ))}
      </CardPanel>
    </Card>
  )
}

/** Real components reading the tokens the bar above changes. */
export function Retheme() {
  return (
    <>
      <ThemeBar />
      <div className={styles.specimens}>
        <div>
          <SignUp />
          <Storage />
        </div>
        <div>
          <Rentals />
          <Notifications />
        </div>
        <div>
          <Members />
          <Launch />
        </div>
      </div>
    </>
  )
}
