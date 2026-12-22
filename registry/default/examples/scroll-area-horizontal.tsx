import { ScrollArea } from "@/registry/default/ui/scroll-area"

const columns = [
  { title: "Backlog", tasks: ["Audit color contrast", "Draft release notes"] },
  { title: "In progress", tasks: ["Invoice export", "Mobile navigation"] },
  { title: "In review", tasks: ["Usage alerts"] },
  { title: "Done", tasks: ["Team invitations", "Dark mode"] },
]

export default function ScrollAreaHorizontal() {
  return (
    <ScrollArea
      orientation="horizontal"
      role="region"
      aria-label="Task board"
      className="w-full min-w-0 max-w-md rounded-xl border bg-background shadow-[var(--hui-shadow-soft)]"
    >
      <div className="flex w-max gap-3 p-4">
        {columns.map((column) => (
          <div key={column.title} className="w-44 shrink-0">
            <h4 className="mb-2 text-sm font-semibold">{column.title}</h4>
            <ul className="grid gap-2">
              {column.tasks.map((task) => (
                <li
                  key={task}
                  className="rounded-md bg-muted px-3 py-2 text-sm"
                >
                  {task}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </ScrollArea>
  )
}
