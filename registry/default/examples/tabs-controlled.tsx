"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/default/ui/tabs"

export default function TabsControlled() {
  const [tab, setTab] = React.useState("overview")

  return (
    <Tabs
      value={tab}
      onValueChange={(value) => setTab(value as string)}
      className="w-full max-w-sm gap-3"
    >
      <TabsList variant="underline" className="justify-start border-b">
        <TabsTab value="overview">Overview</TabsTab>
        <TabsTab value="invoices">Invoices</TabsTab>
      </TabsList>
      <TabsPanel
        value="overview"
        className="grid min-h-24 content-start justify-items-start gap-3 text-sm"
      >
        <p>1 invoice is overdue.</p>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setTab("invoices")}
        >
          Review invoices
        </Button>
      </TabsPanel>
      <TabsPanel value="invoices" className="min-h-24 text-sm">
        INV-1044, $96.50, due Feb 20
      </TabsPanel>
    </Tabs>
  )
}
