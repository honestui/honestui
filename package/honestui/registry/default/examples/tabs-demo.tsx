"use client"

import { useState } from "react"
import { Bell, CreditCard, User } from "honestui/icons"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/registry/default/ui/avatar"
import { Label } from "@/registry/default/ui/label"
import { Switch } from "@/registry/default/ui/switch"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/default/ui/tabs"

export default function TabsDemo() {
  const [digest, setDigest] = useState(true)

  return (
    <Tabs defaultValue="profile" className="@container/account w-full max-w-sm gap-3 text-[var(--hui-color-foreground-base-primary)]">
      <TabsList aria-label="Account settings">
        <TabsTab value="profile">
          <User className="@max-[22rem]/account:hidden" aria-hidden="true" />
          Profile
        </TabsTab>
        <TabsTab value="notifications">
          <Bell className="@max-[22rem]/account:hidden" aria-hidden="true" />
          Notifications
        </TabsTab>
        <TabsTab value="billing">
          <CreditCard className="@max-[22rem]/account:hidden" aria-hidden="true" />
          Billing
        </TabsTab>
      </TabsList>
      <TabsPanel value="profile">
        <div className="flex min-h-16 items-center gap-3 px-2">
          <Avatar size="6">
            <AvatarImage
              src="https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=144&h=144&dpr=2&q=80"
              alt=""
            />
            <AvatarFallback>SC</AvatarFallback>
          </Avatar>
          <div className="min-w-0 text-sm font-semibold">
            Sarah Chen
            <p className="truncate text-[13px] font-normal text-[var(--hui-color-foreground-base-secondary)]">
              sarah@example.com
            </p>
          </div>
        </div>
      </TabsPanel>
      <TabsPanel value="notifications">
        <Label className="flex min-h-16 w-full cursor-pointer items-center justify-between gap-3 px-2">
          <span className="text-sm font-semibold">
            Weekly digest
            <span className="block text-[13px] font-normal text-[var(--hui-color-foreground-base-secondary)]">
              Project updates every Monday
            </span>
          </span>
          <Switch checked={digest} onCheckedChange={setDigest} />
        </Label>
      </TabsPanel>
      <TabsPanel value="billing">
        <div className="flex min-h-16 items-center justify-between gap-3 px-2 text-sm font-semibold">
          <div>
            Studio plan
            <p className="text-[13px] font-normal text-[var(--hui-color-foreground-base-secondary)]">
              3 seats · Billed monthly
            </p>
          </div>
          <span className="text-xl tracking-tight">$36</span>
        </div>
      </TabsPanel>
    </Tabs>
  )
}
