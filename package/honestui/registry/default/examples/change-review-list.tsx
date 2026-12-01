"use client"

import {
  ChangeReview,
  type ChangeReviewFieldNode,
} from "@/registry/default/product/change-review/change-review"

type Member = { id: string; name: string; role: string }

const saved: { members: Member[] } = {
  members: [
    { id: "m1", name: "Sam Cole", role: "Editor" },
    { id: "m2", name: "Dee Park", role: "Viewer" },
    { id: "m3", name: "Owen Wright", role: "Viewer" },
  ],
}

// Dee's role changed, so she is listed as changed instead of added or removed.
const draft: { members: Member[] } = {
  members: [
    { id: "m1", name: "Sam Cole", role: "Editor" },
    { id: "m2", name: "Dee Park", role: "Admin" },
    { id: "m4", name: "Ana Ruiz", role: "Editor" },
    { id: "m5", name: "Li Wei", role: "Viewer" },
    { id: "m6", name: "Hana Sato", role: "Viewer" },
  ],
}

const fields: ChangeReviewFieldNode[] = [
  {
    key: "members",
    label: "Team access",
    type: "list",
    itemKey: "id",
    itemLabel: (member: Member) => `${member.name}, ${member.role}`,
  },
]

export default function ChangeReviewListExample() {
  return (
    <ChangeReview
      aria-label="Changes to team access"
      before={saved}
      after={draft}
      fields={fields}
      maxListItems={3}
      className="max-w-2xl"
    />
  )
}
