import { TaskRows } from "@/registry/honest-ai/ai/task-rows"

export default function TaskRowsCardsExample() {
  return (
    <div className="w-full max-w-md min-w-0">
      <TaskRows
        tasks={[
          { id: "schema", label: "Read the schema", status: "done" },
          { id: "migration", label: "Write the migration", summary: "1 file", status: "running" },
          { id: "staging", label: "Run it on staging", status: "queued" },
        ]}
      />
    </div>
  )
}
