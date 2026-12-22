"use client"

import * as React from "react"

import {
  NativeSelect,
  NativeSelectOption,
} from "@/registry/default/ui/native-select"

const tasks = [
  { title: "Update billing copy", status: "todo", due: "Mar 4", day: 4 },
  { title: "Fix CSV export", status: "in-progress", due: "Mar 1", day: 1 },
  { title: "Review sign-up flow", status: "in-progress", due: "Mar 9", day: 9 },
  { title: "Archive old projects", status: "done", due: "Feb 26", day: -2 },
] as const

export default function NativeSelectToolbar() {
  const [status, setStatus] = React.useState("all")
  const [sort, setSort] = React.useState("soonest")

  const visible = tasks
    .filter((task) => status === "all" || task.status === status)
    .sort((a, b) => (sort === "soonest" ? a.day - b.day : b.day - a.day))

  return (
    <div className="w-full max-w-md">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-[0.5px] border-border pb-2">
        <NativeSelect
          variant="text"
          size="sm"
          aria-label="Filter by status"
          wrapperClassName="w-36 max-w-full"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <NativeSelectOption value="all">All statuses</NativeSelectOption>
          <NativeSelectOption value="todo">To do</NativeSelectOption>
          <NativeSelectOption value="in-progress">In progress</NativeSelectOption>
          <NativeSelectOption value="done">Done</NativeSelectOption>
        </NativeSelect>
        <NativeSelect
          variant="text"
          size="sm"
          aria-label="Sort by due date"
          wrapperClassName="w-36 max-w-full"
          value={sort}
          onChange={(event) => setSort(event.target.value)}
        >
          <NativeSelectOption value="soonest">Due soonest</NativeSelectOption>
          <NativeSelectOption value="latest">Due latest</NativeSelectOption>
        </NativeSelect>
      </div>
      <ul className="m-0 min-h-36 list-none p-0">
        {visible.map((task) => (
          <li
            key={task.title}
            className="flex justify-between gap-4 px-2 py-2 text-sm text-foreground"
          >
            {task.title}
            <span className="shrink-0 text-muted-foreground">{task.due}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
