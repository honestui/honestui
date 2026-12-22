"use client"

import { useState } from "react"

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
    <Tabs defaultValue="profile" className="w-full max-w-sm">
      <TabsList aria-label="Account settings">
        <TabsTab value="profile">Profile</TabsTab>
        <TabsTab value="notifications">Notifications</TabsTab>
        <TabsTab value="billing">Billing</TabsTab>
      </TabsList>
      <TabsPanel value="profile">
        <div className="flex min-h-24 items-center gap-3 px-2">
          <Avatar size="7">
            <AvatarImage
              src="https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=144&h=144&dpr=2&q=80"
              alt=""
            />
            <AvatarFallback>SC</AvatarFallback>
          </Avatar>
          <div className="min-w-0 text-sm font-semibold">
            Sarah Chen
            <p className="truncate text-[13px] font-normal text-muted-foreground">
              sarah@example.com
            </p>
          </div>
        </div>
      </TabsPanel>
      <TabsPanel value="notifications">
        <Label className="flex min-h-24 w-full cursor-pointer items-center justify-between gap-3 px-2">
          <span className="text-sm font-semibold">
            Weekly digest
            <span className="block text-[13px] font-normal text-muted-foreground">
              Project updates every Monday
            </span>
          </span>
          <Switch checked={digest} onCheckedChange={setDigest} />
        </Label>
      </TabsPanel>
      <TabsPanel value="billing">
        <div className="flex min-h-24 items-center justify-between gap-3 px-2 text-sm font-semibold">
          <div>
            Studio plan
            <p className="text-[13px] font-normal text-muted-foreground">
              3 seats · Billed monthly
            </p>
          </div>
          <span className="text-xl tracking-tight">$36</span>
        </div>
      </TabsPanel>
    </Tabs>
  )
}
