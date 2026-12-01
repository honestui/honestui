import { Book as BookIcon, Calendar as CalendarIcon } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/registry/default/ui/empty"

export default function EmptyDemo() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CalendarIcon />
        </EmptyMedia>
        <EmptyTitle>No upcoming meetings</EmptyTitle>
        <EmptyDescription>
          Meetings you schedule or are invited to appear here.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <div className="flex gap-2">
          <Button size="sm">Schedule meeting</Button>
          <Button variant="secondary" size="sm">
            <BookIcon className="opacity-72" />
            Read the guide
          </Button>
        </div>
      </EmptyContent>
    </Empty>
  )
}
