import { KanbanList } from "@/registry/default/ui/kanban-list"

export default function KanbanListBoard() {
  return (
    <KanbanList
      ariaLabel="Product roadmap"
      columns={[
        { id: "todo", name: "Backlog", progress: 0 },
        { id: "doing", name: "In progress", progress: 0.5 },
        { id: "done", name: "Done", progress: 1 },
      ]}
      defaultItems={[
        { id: "1", stage: "todo", name: "Workspace permissions", reference: "PRD-128", label: "Platform", priority: 3, assignee: "Ava Rodriguez" },
        { id: "2", stage: "todo", name: "Design empty states", reference: "PRD-131", label: "Design", priority: 2, assignee: "Liam Chen" },
        { id: "3", stage: "todo", name: "Export reports as CSV", reference: "PRD-134", label: "Analytics", priority: 1, assignee: "Maya Patel" },
        { id: "4", stage: "doing", name: "Keyboard shortcuts", reference: "PRD-122", label: "Experience", priority: 2, assignee: "Liam Chen" },
        { id: "5", stage: "doing", name: "Refine search results", reference: "PRD-126", label: "Design", priority: 3, assignee: "Sofia Lee" },
        { id: "6", stage: "doing", name: "Email notifications", reference: "PRD-120", label: "Platform", priority: 1, assignee: "Noah Blake" },
        { id: "7", stage: "done", name: "Update app icons", reference: "PRD-112", label: "Design", priority: 1, assignee: "Sofia Lee" },
        { id: "8", stage: "done", name: "Shareable links", reference: "PRD-116", label: "Platform", priority: 3, assignee: "Maya Patel" },
        { id: "9", stage: "done", name: "New onboarding flow", reference: "PRD-118", label: "Experience", priority: 2, assignee: "Ava Rodriguez" },
      ]}
    />
  )
}
