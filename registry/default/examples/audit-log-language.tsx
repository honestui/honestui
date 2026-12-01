"use client"

import { AuditLog, type AuditLogEntry } from "@/registry/default/product/audit-log/audit-log"

const now = Date.UTC(2026, 10, 26, 15, 30)

const entries: AuditLogEntry[] = [
  {
    id: "l1",
    actor: { name: "Lena Vogt" },
    action: "änderte den Tarif von",
    target: { label: "Nordwind GmbH" },
    timestamp: Date.UTC(2026, 10, 26, 15, 12),
    changes: [
      { label: "Tarif", before: "Team", after: "Business" },
      { label: "Bestellnummer", before: "", after: "PO-7781" },
    ],
    details: [{ label: "IP-Adresse", value: "203.0.113.24", mono: true }],
  },
  {
    id: "l2",
    actor: { name: "Jonas Keller" },
    action: "lud ein:",
    target: { label: "mara@nordwind.example" },
    timestamp: Date.UTC(2026, 10, 24, 9, 40),
  },
]

export default function AuditLogLanguage() {
  return (
    <AuditLog
      entries={entries}
      now={now}
      timeZone="Europe/Berlin"
      locale="de-DE"
      labels={{
        title: "Aktivität",
        count: (count) => `${count} ${count === 1 ? "Ereignis" : "Ereignisse"}`,
        today: "Heute",
        yesterday: "Gestern",
        minutesAgo: (minutes) => `vor ${minutes} Min.`,
        hoursAgo: (hours) => `vor ${hours} Std.`,
        notSet: "Nicht festgelegt",
        was: "War",
        now: "jetzt",
        details: "Details",
        time: "Zeit",
      }}
    />
  )
}
