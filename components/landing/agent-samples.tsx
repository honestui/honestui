"use client"

import { Tabs } from "@base-ui/react/tabs"
import { useState } from "react"

import { InstallCommand } from "@/components/landing/install-command"
import styles from "@/components/landing/landing.module.css"
import { unpack } from "@/components/landing/packed-code"

export type AgentSample = {
  id: string
  title: string
  lead: string
  body: string
  command: string
  links: readonly { label: string; href: string }[]
  html: string
}

/** Four ways in: what you copy on the left, what comes back on the right. */
export function AgentSamples({ items }: { items: AgentSample[] }) {
  const [active, setActive] = useState(items[0].id)

  return (
    <Tabs.Root onValueChange={(value: string) => setActive(value)} value={active}>
      <Tabs.List activateOnFocus aria-label="Ways to connect" className={styles.agentList}>
        {items.map((item) => (
          <Tabs.Tab className={styles.agentTab} key={item.id} value={item.id}>
            {item.title}
          </Tabs.Tab>
        ))}
        <Tabs.Indicator className={styles.agentLine} />
      </Tabs.List>
      <div className={styles.agent}>
        {items.map((item) => (
          <Tabs.Panel
            className={styles.agentPanel}
            hidden={false}
            inert={item.id !== active}
            keepMounted
            key={item.id}
            value={item.id}
          >
            <div className={styles.agentAbout}>
              <h3>{item.lead}</h3>
              <p>{item.body}</p>
              <div className={styles.agentUse}>
                <InstallCommand command={item.command} />
                <ul>
                  {item.links.map((link) => (
                    <li key={link.href}>
                      <a href={link.href}>{link.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className={styles.code}>
              <div
                aria-label={`${item.title} result`}
                className={styles.codeScroll}
                dangerouslySetInnerHTML={{ __html: unpack(item.html) }}
                role="region"
                tabIndex={0}
              />
            </div>
          </Tabs.Panel>
        ))}
      </div>
    </Tabs.Root>
  )
}
