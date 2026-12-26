import { KanbanList } from "@/registry/default/ui/kanban-list"

export default function KanbanListKanbanDemo() {
  return (
    <KanbanList
      ariaLabel="Call queue"
      columns={[
        { id: "to-call", name: "To call", progress: 0 },
        { id: "called", name: "Called", progress: 1, color: "var(--hui-color-foreground-success-primary)" },
      ]}
      defaultItems={[
        { id: "ava", company: "Northstar", name: "Ava Rodriguez", stage: "to-call", action: "+1 415 555 0142", note: "Referred by Marcus Lee", age: "12m" },
        { id: "liam", company: "Layers", name: "Liam Chen", stage: "to-call", action: "+1 206 555 0188", note: "Asked about the team plan", age: "38m" },
        { id: "sophie", company: "Forma", name: "Sophie Williams", stage: "to-call", action: "+44 20 7946 0831", note: "Requested a pricing guide", age: "2h" },
        { id: "noah", company: "Orbit", name: "Noah Thompson", stage: "called", action: "+1 312 555 0194", note: "Follow up after finance review", age: "1d" },
        { id: "maya", company: "Bloom", name: "Maya Patel", stage: "called", action: "+1 646 555 0129", note: "Interested in annual billing", age: "1d" },
        { id: "ethan", company: "Summit", name: "Ethan Brooks", stage: "called", action: "+1 617 555 0165", note: "Needs SSO and audit logs", age: "2d" },
      ]}
    />
  )
}
