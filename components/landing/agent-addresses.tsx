"use client"

import { Play } from "honestui/icons"

import { useCallback, useEffect, useRef, useState } from "react"

import { InstallCommand } from "@/components/landing/install-command"
import { IntentLink } from "@/components/landing/intent-link"
import styles from "@/components/landing/landing.module.css"

export type Address = {
  id: "mcp" | "api" | "cli" | "markdown"
  title: string
  body: string
  command: string
  link: { label: string; href: string }
}

const MORE = [
  { label: "API index", href: "/api/v1" },
  { label: "MCP endpoint", href: "/mcp" },
  { label: "Agent skill", href: "/skill.md" },
]
const LINES = 15

type Reply = { request: string; summary: string; lines: string[]; failed?: boolean }

/** What each address is asked for, and how its answer reads as a few lines. */
const REQUESTS: Partial<Record<Address["id"], { request: string; ask: () => Promise<Response>; read: (text: string) => string[] }>> = {
  mcp: {
    request: "POST /mcp  tools/list",
    ask: () =>
      fetch("/mcp", {
        method: "POST",
        headers: { accept: "application/json, text/event-stream", "content-type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
      }),
    read: (text) => {
      const data = text.match(/^data: (.+)$/m)?.[1] ?? text
      const tools: { name: string; description?: string }[] = JSON.parse(data).result.tools
      // Broken by words, so a description reads whole instead of running off the edge.
      return tools.flatMap((tool) => [
        tool.name,
        ...((tool.description ?? "").match(/.{1,46}(?:\s|$)/g) ?? []).map((line) => `  ${line}`),
        "",
      ])
    },
  },
  api: {
    request: "GET /api/v1/registry/switch",
    ask: () => fetch("/api/v1/registry/switch"),
    read: (text) => {
      const item = JSON.parse(text)
      return [
        `name          ${item.name}`,
        `type          ${item.type}`,
        `dependencies  ${(item.dependencies ?? []).join(", ") || "none"}`,
        "",
        ...String(item.files[0].content).split("\n"),
      ]
    },
  },
  markdown: {
    request: "GET /docs/components/switch.md",
    ask: () => fetch("/docs/components/switch.md"),
    read: (text) => text.split("\n"),
  },
}

const kilobytes = (bytes: number) => `${(bytes / 1024).toFixed(1)} KB`

/** Four ways in. Three can be asked right here, and answer for real. */
export function AgentAddresses({ items }: { items: Address[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const [reply, setReply] = useState<Reply | null>(null)
  const [pending, setPending] = useState<Address["id"] | null>(null)
  const turn = useRef(0)

  const run = useCallback(async (id: Address["id"]) => {
    const entry = REQUESTS[id]
    if (!entry) return
    const mine = ++turn.current
    setPending(id)
    const start = performance.now()
    try {
      const response = await entry.ask()
      const text = await response.text()
      const took = Math.round(performance.now() - start)
      if (mine !== turn.current) return
      const summary = `${response.status} in ${took} ms, ${kilobytes(new Blob([text]).size)}`
      setReply({ request: entry.request, summary, lines: response.ok ? entry.read(text) : [], failed: !response.ok })
    } catch {
      if (mine === turn.current) {
        setReply({ request: entry.request, summary: "No answer. Check the connection and run it again.", lines: [], failed: true })
      }
    }
    if (mine === turn.current) setPending(null)
  }, [])

  // One small request the first time the section is read, so it never sits empty.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        // Never over the answer to something the reader asked first.
        if (turn.current === 0) void run("api")
      },
      { threshold: 0.35 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [run])

  return (
    <>
      <div className={styles.agents} ref={ref}>
        <ul className={styles.addresses}>
          {items.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              {REQUESTS[item.id] ? (
                <button
                  aria-label={`Run ${item.title}`}
                  className={styles.runButton}
                  disabled={pending === item.id}
                  onClick={() => run(item.id)}
                  type="button"
                >
                  <Play aria-hidden="true" />
                  Run
                </button>
              ) : null}
              <p>
                {item.body} <a href={item.link.href}>{item.link.label}</a>
              </p>
              <InstallCommand command={item.command} />
            </li>
          ))}
        </ul>
        <div aria-label="Response" className={styles.console} role="region" tabIndex={0}>
          <p>
            <span>{reply?.request ?? "GET /api/v1/registry/switch"}</span>
            <span data-failed={reply?.failed || undefined} role="status">
              {pending ? "Asking…" : (reply?.summary ?? "")}
            </span>
          </p>
          {reply?.lines.length ? (
            <pre key={`${reply.request}${reply.summary}`}>
              {reply.lines.slice(0, LINES).map((line, index) => (
                <span key={index} style={{ "--i": index } as React.CSSProperties}>
                  {line || " "}
                </span>
              ))}
              {reply.lines.length > LINES ? (
                <span style={{ "--i": LINES } as React.CSSProperties}>{`${reply.lines.length} lines in all`}</span>
              ) : null}
            </pre>
          ) : null}
        </div>
      </div>
      <ul className={styles.addressLinks}>
        {MORE.map((link) => (
          <li key={link.href}>
            <a href={link.href}>{link.label}</a>
          </li>
        ))}
        <li>
          <IntentLink href="/developers">All developer resources</IntentLink>
        </li>
      </ul>
    </>
  )
}
