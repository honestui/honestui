"use client"

import { House, Key, Search, Settings, Shield, Users } from "honestui/icons"

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react"

import styles from "@/components/landing/landing.module.css"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardFooter, CardHeader, CardPanel, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const NAV = [
  { label: "Overview", icon: House },
  { label: "Members", icon: Users, current: true },
  { label: "Security", icon: Shield },
  { label: "API keys", icon: Key },
  { label: "Settings", icon: Settings },
]

type Person = { name: string; initials: string; role: string; seen: string; invited?: boolean }

const PEOPLE: Person[] = [
  { name: "Clara Lindqvist", initials: "CL", role: "Owner", seen: "Now" },
  { name: "Tobias Renner", initials: "TR", role: "Editor", seen: "12 minutes ago" },
  { name: "Amara Nwosu", initials: "AN", role: "Editor", seen: "1 hour ago" },
  { name: "Jun Takeda", initials: "JT", role: "Viewer", seen: "3 hours ago" },
  { name: "Ines Caldeira", initials: "IC", role: "Viewer", seen: "Yesterday" },
  { name: "Rhys Morgan", initials: "RM", role: "Editor", seen: "Yesterday" },
  { name: "Noor Haddad", initials: "NH", role: "Viewer", seen: "2 days ago" },
]
const SEATS = 15
const TAKEN = 13
const SENT_MS = 1800

/** One part of the product: when it arrives, and where from. */
function Piece({
  at,
  x = 0,
  y = 0,
  turn = 0,
  from = 1,
  className,
  children,
}: {
  at: number
  x?: number
  y?: number
  turn?: number
  /** The size it starts at, against its own. */
  from?: number
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={className ? `${styles.piece} ${className}` : styles.piece}
      style={{ "--at": at, "--x": `${x}px`, "--y": `${y}px`, "--turn": `${turn}deg`, "--from": from } as CSSProperties}
    >
      {children}
    </div>
  )
}

/** A product made of the library's own parts. It builds itself around one button, then works. */
export function ProductScene({ built, onAnswer }: { built: boolean; onAnswer: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [people, setPeople] = useState(PEOPLE)
  const [email, setEmail] = useState("mae@osier.example")
  const [canEdit, setCanEdit] = useState(true)
  const [query, setQuery] = useState("")
  const [sent, setSent] = useState("")
  const [twoStep, setTwoStep] = useState<boolean | null>(null)
  const invited = people.length - PEOPLE.length
  const taken = TAKEN + invited
  const full = taken >= SEATS

  // The scene opens on this button, so it has to know where the button is.
  useLayoutEffect(() => {
    const product = ref.current
    const button = product?.querySelector<HTMLElement>("[data-scene-start]")
    if (!product || !button) return
    const measure = () => {
      let x = button.offsetWidth / 2
      let y = button.offsetHeight / 2
      for (let el: HTMLElement | null = button; el && el !== product; el = el.offsetParent as HTMLElement | null) {
        x += el.offsetLeft
        y += el.offsetTop
      }
      product.style.setProperty("--bx", `${x}px`)
      product.style.setProperty("--by", `${y}px`)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(product)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!sent) return
    const timeout = window.setTimeout(() => setSent(""), SENT_MS)
    return () => window.clearTimeout(timeout)
  }, [sent])

  const invite = (event: FormEvent) => {
    event.preventDefault()
    const name = email.split("@")[0]
    setPeople((current) => [
      {
        name: email,
        initials: name.slice(0, 2).toUpperCase(),
        role: canEdit ? "Editor" : "Viewer",
        seen: "Invited just now",
        invited: true,
      },
      ...current,
    ])
    setSent(`Invited ${email}`)
    setEmail("")
    onAnswer()
  }

  const shown = people.filter((person) => person.name.toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <div aria-label="Sample product" className={styles.product} inert={!built} ref={ref} role="group">
      <div className={styles.productNav}>
        <Piece at={0.48} x={-120}>
          <p>Osier</p>
        </Piece>
        {NAV.map(({ label, icon: Icon, current }, index) => (
          <Piece at={0.5 + index * 0.025} key={label} x={-160} y={index * 14}>
            <span data-current={current}>
              <Icon /> {label}
            </span>
          </Piece>
        ))}
        <Piece at={0.64} className={styles.productSeats} y={90}>
          <p>
            <span>Seats</span>{" "}
            <span>
              {taken} of {SEATS}
            </span>
          </p>
          <Progress aria-label="Seats" value={built ? (taken / SEATS) * 100 : 0} />
        </Piece>
      </div>

      <div className={styles.productMain}>
        <div className={styles.productTop}>
          <Piece at={0.34} x={-60} y={-50}>
            <strong>Members</strong>
          </Piece>
          <Piece at={0.4} className={styles.productSearch} x={60} y={-70}>
            <Search />
            <Input
              aria-label="Find a person"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a person"
              value={query}
            />
          </Piece>
        </div>
        <Table>
          <TableHeader>
            <TableRow className={styles.productRow} style={{ "--at": 0.4 } as CSSProperties}>
              <TableHead>Person</TableHead>
              <TableHead>Role</TableHead>
              <TableHead className="text-right">Last active</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((person, index) => {
              const at = 0.4 + Math.min(index, 7) * 0.034
              return (
                <TableRow
                  className={styles.productRow}
                  data-invited={person.invited || undefined}
                  key={person.name}
                  style={{ "--at": at } as CSSProperties}
                >
                  <TableCell>
                    <Piece at={at} className="flex items-center gap-3" turn={-3} x={-90} y={50}>
                      <Avatar>
                        <AvatarFallback>{person.initials}</AvatarFallback>
                      </Avatar>
                      <span className="truncate">{person.name}</span>
                    </Piece>
                  </TableCell>
                  <TableCell>
                    <Piece at={at + 0.05} className="w-fit" from={0.2}>
                      <Badge variant={person.role === "Owner" ? "default" : "secondary"}>{person.role}</Badge>
                    </Piece>
                  </TableCell>
                  <TableCell className="text-right">
                    <Piece at={at + 0.03} x={70} y={30}>
                      {person.seen}
                    </Piece>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
        {shown.length === 0 ? <p className={styles.productEmpty}>No one by that name.</p> : null}
      </div>

      <div className={styles.productSide}>
        <form onSubmit={invite}>
          <Card>
            <CardHeader>
              <Piece at={0.07} y={-44}>
                <CardTitle>Invite people</CardTitle>
                <CardDescription>They join as soon as they accept.</CardDescription>
              </Piece>
            </CardHeader>
            <CardPanel className="flex flex-col gap-4">
              <Piece at={0.1} className="flex flex-col gap-2" turn={-3} x={-150}>
                <Label htmlFor="scene-email">Email</Label>
                <Input
                  id="scene-email"
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@example.com"
                  required
                  type="email"
                  value={email}
                />
              </Piece>
              <Piece at={0.14} turn={3} x={150}>
                <label className="flex items-center gap-3 text-sm">
                  <Checkbox checked={canEdit} onCheckedChange={setCanEdit} /> Can edit projects
                </label>
              </Piece>
            </CardPanel>
            <CardFooter>
              <Button className="w-full" data-scene-start="" disabled={full && !sent} type="submit" variant="accent">
                {sent ? "Invite sent" : full ? "No seats left" : "Send invite"}
              </Button>
            </CardFooter>
          </Card>
        </form>
        <Piece at={0.34} className={styles.productAccess} turn={4} x={60} y={150}>
          <Card>
            <CardHeader>
              <CardTitle>Access</CardTitle>
            </CardHeader>
            <CardPanel className="flex flex-col gap-4">
              <label className="flex items-center justify-between text-sm">
                Require two-step sign in <Switch checked={twoStep ?? built} onCheckedChange={setTwoStep} />
              </label>
              <label className="flex items-center justify-between text-sm">
                Let editors invite <Switch />
              </label>
            </CardPanel>
          </Card>
        </Piece>
        <span className="sr-only" role="status">
          {sent}
        </span>
      </div>
    </div>
  )
}
