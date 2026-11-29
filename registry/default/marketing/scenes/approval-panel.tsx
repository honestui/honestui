import { CornerDownRight as ReplyIcon } from "honestui/icons"

import {
  CAST,
  SceneAvatar,
  SceneButton,
  SceneMeta,
  SceneRoot,
  SceneStatus,
  type CastMember,
  type Status,
} from "./parts"

const DEFAULT_APPROVERS: { who: CastMember; status: Status; note: string }[] = [
  { who: "ines", status: "approved", note: "Tue 14:10" },
  { who: "tomas", status: "approved", note: "Wed 9:44" },
  { who: "priya", status: "waiting", note: "Due Thu 17:00" },
]

/** One decision: what is asked, who has answered, and when it is due. */
function ApprovalPanelScene({
  approvers = DEFAULT_APPROVERS,
  showActions = true,
}: {
  approvers?: typeof DEFAULT_APPROVERS
  showActions?: boolean
}) {
  return (
    <SceneRoot>
      <div className="px-5 pt-5 pb-4">
        <SceneMeta>Approval · Version 4</SceneMeta>
        <p className="m-0 mt-1 text-[1.0625rem] leading-6 tracking-[-0.014em] [font-weight:500]">
          Returns policy, EU
        </p>
        <p className="m-0 mt-2 text-(--mkt-ink-soft)">
          Two changes since version 3. Publishes when everyone has approved.
        </p>
      </div>

      <div className="border-y-[0.5px] border-(--mkt-line)">
        {approvers.map((approver) => (
          <div
            key={approver.who}
            className="flex items-center gap-3 border-b-[0.5px] border-(--mkt-line) px-5 py-3 last:border-b-0"
          >
            <SceneAvatar who={approver.who} className="size-7" />
            <span className="min-w-0 leading-4">
              <span className="block truncate [font-weight:500]">{CAST[approver.who].name}</span>
              <span className="block text-[0.75rem] text-(--mkt-ink-soft)">
                {CAST[approver.who].team}
              </span>
            </span>
            <span className="ms-auto text-end leading-4">
              <SceneStatus status={approver.status} />
              <span className="block text-[0.75rem] text-(--mkt-ink-soft) tabular-nums">
                {approver.note}
              </span>
            </span>
          </div>
        ))}
      </div>

      {showActions && (
        <div className="flex items-center gap-2 px-5 py-4">
          <SceneButton tone="solid" className="flex-1">
            Approve
          </SceneButton>
          <SceneButton className="flex-1">
            <ReplyIcon className="size-3.5" strokeWidth={1.5} />
            Ask for changes
          </SceneButton>
        </div>
      )}
    </SceneRoot>
  )
}

export { ApprovalPanelScene }
