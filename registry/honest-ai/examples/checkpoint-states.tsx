import { Checkpoint } from "@/registry/honest-ai/ai/checkpoint"

/** Nothing is restored here. Each row shows one state. */
export default function CheckpointStatesExample() {
  return (
    <div className="flex w-full max-w-lg min-w-0 flex-col gap-[var(--hui-space-5)]">
      <Checkpoint label="Start of session" time="2:14 PM" />
      <Checkpoint label="Before the schema change" time="2:22 PM" status="restoring" />
      <Checkpoint label="Invoice tests passing" time="2:31 PM" status="restored" />
    </div>
  )
}
