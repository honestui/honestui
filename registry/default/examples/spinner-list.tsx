import { Spinner } from "@/registry/default/ui/spinner"

const members = ["Nora Patel", "Leo Martin", "Mia Chen"]

export default function SpinnerList() {
  return (
    <ul
      aria-busy="true"
      className="w-full max-w-xs divide-y rounded-md border text-sm"
    >
      {members.map((member) => (
        <li key={member} className="px-4 py-3">
          {member}
        </li>
      ))}
      <li className="flex items-center justify-center gap-2 px-4 py-3 text-muted-foreground">
        <Spinner size="sm" label="Loading more people" />
        <span aria-hidden="true">Loading more people…</span>
      </li>
    </ul>
  )
}
