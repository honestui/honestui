import { KanbanList } from "@/registry/default/ui/kanban-list"

export default function KanbanListListDemo() {
  return (
    <KanbanList
      ariaLabel="Editorial calendar"
      view="list"
      columns={["Pitches", "Editing", "Published"]}
      defaultItems={[
        { id: "a", stage: "Pitches", name: "The making of a logotype", label: "Feature", assignee: "Alice Han" },
        { id: "b", stage: "Pitches", name: "Studio visit", label: "Interview", assignee: "James Hill" },
        { id: "c", stage: "Editing", name: "A guide to variable fonts", label: "Tutorial", assignee: "June Kim" },
        { id: "d", stage: "Published", name: "Designing for print", label: "Feature", assignee: "Alice Han" },
      ]}
    />
  )
}
