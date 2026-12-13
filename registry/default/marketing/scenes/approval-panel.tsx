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

/** What happened to this version, newest first. Shown only where the frame has room. */
const ACTIVITY: { who: CastMember; text: string; when: string }[] = [
  { who: "tomas", text: "approved version 4", when: "Wed 9:44" },
  { who: "priya", text: "asked about the 31 January cutoff", when: "Wed 10:05" },
  { who: "ines", text: "approved version 4", when: "Tue 14:10" },
  { who: "jonas", text: "asked for approval", when: "Mon 9:12" },
]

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
    <SceneRoot className="flex flex-col">
      <div className="px-5 pt-5 pb-4">
        <SceneMeta>Approval · Version 4</SceneMeta>
        <p className="m-0 mt-1 text-[1.0625rem] leading-6 tracking-[-0.014em] [font-weight:500]">
          Returns policy, EU
        </p>
        <p className="m-0 mt-2 text-(--mkt-ink-soft)">
          Two changes since version 3. Publishes when everyone has approved.
        </p>
      </div>

      <div className="border-y border-(--mkt-line)">
        {approvers.map((approver) => (
          <div
            key={approver.who}
            className="flex items-center gap-2 border-b border-(--mkt-line) px-3 py-3 @sm:gap-3 @sm:px-5 last:border-b-0"
          >
            <SceneAvatar who={approver.who} className="size-7" />
            <span className="min-w-0 leading-4">
              <span className="block truncate [font-weight:500]">{CAST[approver.who].name}</span>
              <span className="block text-[0.8125rem] text-(--mkt-ink-soft)">
                {CAST[approver.who].team}
              </span>
            </span>
            <span className="ms-auto text-end leading-4">
              <SceneStatus status={approver.status} />
              <span className="block text-[0.8125rem] text-(--mkt-ink-soft) tabular-nums">
                {approver.note}
              </span>
            </span>
          </div>
        ))}
      </div>

      {showActions && (
        <div className="flex flex-wrap items-center gap-2 px-3 py-4 @sm:px-5">
          <SceneButton tone="solid" className="flex-1 px-2 @sm:px-3">
            Approve
          </SceneButton>
          <SceneButton className="flex-1 px-2 @sm:px-3">
            <ReplyIcon className="hidden size-3.5 @sm:inline" strokeWidth={1.5} />
            Ask for changes
          </SceneButton>
        </div>
      )}

      {/* Takes no height of its own. In a frame taller than the panel it
          grows into the space, and rows that do not fit wrap out of view
          instead of being cut in half. The empty first item holds the first
          line, so the heading only shows with at least one row under it. */}
      <div className="flex min-h-0 grow basis-0 flex-col flex-wrap content-start overflow-hidden">
        <span aria-hidden="true" className="h-0 w-full" />
        {ACTIVITY.map((event, index) => (
          <div key={event.text + event.when} className="w-full">
            {index === 0 && (
              <SceneMeta className="block border-t border-(--mkt-line) px-5 pt-4 pb-1">
                Activity
              </SceneMeta>
            )}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 px-5 py-1.5">
              <SceneAvatar who={event.who} />
              <span className="min-w-0 truncate">
                <span className="[font-weight:500]">{CAST[event.who].name.split(" ")[0]}</span>{" "}
                <span className="text-(--mkt-ink-soft)">{event.text}</span>
              </span>
              <SceneMeta className="ms-auto shrink-0 tabular-nums">{event.when}</SceneMeta>
            </div>
          </div>
        ))}
      </div>
    </SceneRoot>
  )
}

export { ApprovalPanelScene }
