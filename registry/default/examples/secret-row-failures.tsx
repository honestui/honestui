"use client"

import {
  SecretList,
  SecretRow,
  type SecretRowSecret,
} from "@/registry/default/product/secret-row/secret-row"

const now = Date.parse("2026-11-26T15:00:00Z")
const day = 24 * 60 * 60 * 1000

const sampleKeys: SecretRowSecret[] = [
  {
    id: "key_warehouse",
    name: "Warehouse sync",
    prefix: "hk_live_",
    last4: "7c21",
    createdAt: now - 60 * day,
    lastUsedAt: now - day,
  },
]

function wait(milliseconds: number) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds))
}

/** There is no server behind this preview. Every request is rejected on purpose. */
async function refuse(): Promise<never> {
  await wait(700)
  throw new Error("This preview rejects every request.")
}

export default function SecretRowFailures() {
  return (
    <SecretList aria-label="Warehouse keys" className="max-w-2xl">
      {sampleKeys.map((key) => (
        <SecretRow
          key={key.id}
          secret={key}
          now={now}
          onReveal={refuse}
          onRotate={refuse}
          onRevoke={refuse}
        />
      ))}
    </SecretList>
  )
}
