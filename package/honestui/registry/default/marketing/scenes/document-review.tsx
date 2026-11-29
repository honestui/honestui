import {
  ChevronDown as ChevronDownIcon,
  FileText as FileTextIcon,
  MessageSquare as MessageIcon,
} from "honestui/icons"

import {
  CAST,
  SceneAvatar,
  SceneAvatars,
  SceneBar,
  SceneButton,
  SceneChange,
  SceneMeta,
  SceneRoot,
  SceneStatus,
  type CastMember,
  type Status,
} from "./parts"

const SECTIONS = [
  { label: "Purpose", open: 0 },
  { label: "Return window", open: 2, current: true },
  { label: "Condition of goods", open: 0 },
  { label: "Refund method", open: 1 },
  { label: "Exceptions", open: 0 },
  { label: "Contact", open: 0 },
]

const APPROVERS: { who: CastMember; status: Status; label: string }[] = [
  { who: "ines", status: "approved", label: "Approved" },
  { who: "tomas", status: "approved", label: "Approved" },
  { who: "priya", status: "waiting", label: "Due Thu" },
]

/** A policy under review: the text, the discussion, and who has signed off. */
function DocumentReviewScene() {
  return (
    <SceneRoot className="flex flex-col">
      <SceneBar>
        <FileTextIcon className="size-4 text-(--mkt-ink-soft)" strokeWidth={1.5} />
        <span className="truncate [font-weight:500]">Returns policy, EU</span>
        <span className="hidden items-center gap-1 rounded-[6px] px-2 py-0.5 text-[0.75rem] text-(--mkt-ink-soft) shadow-[inset_0_0_0_0.5px_var(--mkt-line-strong)] @md:inline-flex">
          Version 4
          <ChevronDownIcon className="size-3" />
        </span>
        <span className="ms-auto flex items-center gap-3">
          <SceneAvatars who={["ines", "tomas", "priya", "jonas"]} className="hidden @lg:flex" />
          <SceneButton tone="solid">Request approval</SceneButton>
        </span>
      </SceneBar>

      <div className="grid min-h-0 flex-1 @2xl:grid-cols-[minmax(0,1fr)_17.5rem] @5xl:grid-cols-[12.5rem_minmax(0,1fr)_19rem]">
        <div className="hidden border-e-[0.5px] border-(--mkt-line) bg-(--mkt-frame-inset) px-3 py-4 @5xl:block">
          <SceneMeta className="block px-2 pb-2">Contents</SceneMeta>
          {SECTIONS.map((section) => (
            <div
              key={section.label}
              className={
                section.current
                  ? "flex items-center justify-between rounded-[8px] bg-(--mkt-line) px-2 py-1.5 [font-weight:500]"
                  : "flex items-center justify-between px-2 py-1.5 text-(--mkt-ink-soft)"
              }
            >
              {section.label}
              {section.open > 0 && (
                <span className="text-[0.75rem] text-(--mkt-ink-soft) tabular-nums [font-weight:400]">
                  {section.open}
                </span>
              )}
            </div>
          ))}
        </div>

        <div className="px-6 py-7 @2xl:px-10 @2xl:py-9 @5xl:px-14">
          <div className="mx-auto max-w-[33rem]">
            <p className="m-0 text-[1.375rem] leading-8 tracking-[-0.022em] [font-weight:500]">
              Return window
            </p>
            <div className="mt-4 flex flex-col gap-4 text-[0.9375rem] leading-[1.7] text-(--mkt-ink)">
              <p className="m-0">
                Customers can return unworn items within <SceneChange from="30" to="45" /> days
                of delivery. Orders placed between 15 November and 24 December can be returned
                until <span className="rounded-[3px] bg-[color-mix(in_oklch,var(--hui-attention-9)_28%,transparent)] px-0.5">31 January</span>.
              </p>
              <p className="m-0">
                The window starts on the day the last parcel in an order arrives. If a parcel is
                left with a neighbor, it starts the next working day.
              </p>
              <p className="m-0 hidden @2xl:block">
                Refunds are paid to the original payment method within{" "}
                <SceneChange from="14 days" to="5 working days" /> of the item reaching our
                warehouse in Rotterdam.
              </p>
            </div>
            <p className="m-0 mt-10 hidden text-[1.375rem] leading-8 tracking-[-0.022em] [font-weight:500] @2xl:block">
              Condition of goods
            </p>
            <p className="m-0 mt-4 hidden text-[0.9375rem] leading-[1.7] @2xl:block">
              Items should be unworn, with labels attached. We accept opened packaging. Glazed ware
              can be returned once, unless it arrived chipped.
            </p>
          </div>
        </div>

        <div className="flex flex-col border-t-[0.5px] border-(--mkt-line) bg-(--mkt-frame-inset) @2xl:border-s-[0.5px] @2xl:border-t-0">
          <div className="border-b-[0.5px] border-(--mkt-line) px-4 py-4">
            <div className="flex items-center justify-between">
              <span className="[font-weight:500]">Approvals</span>
              <SceneMeta className="tabular-nums">2 of 3</SceneMeta>
            </div>
            <div className="mt-3 flex flex-col gap-2.5">
              {APPROVERS.map((approver) => (
                <div key={approver.who} className="flex items-center gap-2.5">
                  <SceneAvatar who={approver.who} />
                  <span className="min-w-0 truncate">
                    {CAST[approver.who].name}
                    <span className="text-(--mkt-ink-soft)"> · {CAST[approver.who].team}</span>
                  </span>
                  <SceneStatus status={approver.status} label={approver.label} className="ms-auto" />
                </div>
              ))}
            </div>
          </div>

          <div className="hidden px-4 py-4 @2xl:block">
            <div className="flex items-center justify-between">
              <span className="[font-weight:500]">Comments</span>
              <SceneMeta className="inline-flex items-center gap-1 tabular-nums">
                <MessageIcon className="size-3.5" strokeWidth={1.5} /> 3 open
              </SceneMeta>
            </div>
            <div className="mt-3.5 flex flex-col gap-4">
              <SceneComment who="tomas" when="9:42">
                45 days matches the winter policy. Costs us about £18k a quarter. Fine by me.
              </SceneComment>
              <SceneComment who="priya" when="10:05">
                Can we name the cutoff time on 31 January? We get asked every year.
              </SceneComment>
            </div>
          </div>
        </div>
      </div>
    </SceneRoot>
  )
}

function SceneComment({
  who,
  when,
  children,
}: {
  who: CastMember
  when: string
  children: React.ReactNode
}) {
  return (
    <div className="flex gap-2.5">
      <SceneAvatar who={who} className="mt-px" />
      <div className="min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="[font-weight:500]">{CAST[who].name.split(" ")[0]}</span>
          <SceneMeta className="tabular-nums">{when}</SceneMeta>
        </div>
        <p className="m-0 text-(--mkt-ink-soft)">{children}</p>
      </div>
    </div>
  )
}

export { DocumentReviewScene, SceneComment }
