"use client"

import { Group, GroupItem, GroupSeparator } from "@/registry/default/ui/group"
import { Input } from "@/registry/default/ui/input"
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/registry/default/ui/select"

const currencies = [
  { value: "usd", label: "USD" },
  { value: "eur", label: "EUR" },
  { value: "gbp", label: "GBP" },
]

export default function GroupWithSelect() {
  return (
    <Group aria-label="Budget" className="w-full max-w-64">
      <GroupItem
        className="flex-1"
        render={
          <Input
            aria-label="Amount"
            inputMode="decimal"
            placeholder="0.00"
            defaultValue="1,250.00"
          />
        }
      />
      <GroupSeparator />
      <Select items={currencies} defaultValue="usd">
        <GroupItem
          className="w-24 shrink-0"
          render={<SelectTrigger aria-label="Currency" />}
        >
          <SelectValue />
        </GroupItem>
        <SelectPopup>
          {currencies.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectPopup>
      </Select>
    </Group>
  )
}
