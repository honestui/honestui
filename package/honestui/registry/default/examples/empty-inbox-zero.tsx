import { Inbox as InboxIcon } from "honestui/icons"

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/registry/default/ui/empty"

export default function EmptyInboxZero() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon"><InboxIcon /></EmptyMedia>
        <EmptyTitle>All caught up</EmptyTitle>
        <EmptyDescription>You have read every notification.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
