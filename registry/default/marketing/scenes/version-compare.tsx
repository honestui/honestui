import { cn } from "@/lib/utils"

import { SceneAvatar, SceneChange, SceneMeta, SceneRoot, type CastMember } from "./parts"

const VERSIONS: { label: string; note: string; who: CastMember; when: string }[] = [
  { label: "Version 4", note: "2 changes", who: "jonas", when: "Today, 9:12" },
  { label: "Version 3", note: "Approved", who: "ines", when: "18 Sep" },
  { label: "Version 2", note: "Approved", who: "tomas", when: "2 Jun" },
  { label: "Version 1", note: "First draft", who: "jonas", when: "11 May" },
]

/** The rest of the section, shown only where the frame has room for it. */
const UNCHANGED = [
  "Orders placed between 15 November and 24 December can be returned until 31 January.",
  "Items go back in their original packaging, with the returns label attached.",
  "Refunds go to the original method of payment.",
  "Sale items can be exchanged but not refunded.",
]

/** What changed, who changed it, and every version before it. */
function VersionCompareScene() {
  return (
    <SceneRoot className="grid grid-cols-1 @xl:grid-cols-[14rem_minmax(0,1fr)]">
      <div className="hidden border-e border-(--mkt-line) bg-(--mkt-frame-inset) p-3 @xl:block">
        {VERSIONS.map((version, index) => (
          <div
            key={version.label}
            className={cn(
              "flex items-center gap-2.5 rounded-(--mkt-radius-control) border border-transparent px-2.5 py-2.5 leading-5",
              index === 0 && "border-(--mkt-line-strong) bg-(--mkt-frame)"
            )}
          >
            <SceneAvatar who={version.who} />
            <span className="min-w-0">
              <span className="block [font-weight:500]">{version.label}</span>
              <span className="block truncate text-[0.8125rem] text-(--mkt-ink-soft)">
                {version.note} · {version.when}
              </span>
            </span>
          </div>
        ))}
      </div>
      <div className="flex min-h-0 flex-col px-3 py-6 @xs:px-6 @xl:p-8">
        <SceneMeta>Version 4, compared with version 3</SceneMeta>
        <div className="mt-4 space-y-5 text-[0.9375rem] leading-[1.7]">
          <ChangeRow who="jonas">
            Customers can return unworn items within <SceneChange from="30" to="45" /> days of
            delivery.
          </ChangeRow>
          <ChangeRow who="tomas">
            Refunds are paid within <SceneChange from="14 days" to="5 working days" /> of the item
            reaching our warehouse.
          </ChangeRow>
        </div>
        {/* Takes no height of its own: in a tall frame the unchanged text
            fills the page, and lines that do not fit wrap out of view. The
            empty first item holds the first line, so the label only shows
            with at least one paragraph under it. */}
        <div className="flex min-h-0 grow basis-0 flex-col flex-wrap content-start overflow-hidden text-[0.9375rem] leading-[1.7] text-(--mkt-ink-soft)">
          <span aria-hidden="true" className="h-0 w-full" />
          {UNCHANGED.map((line, index) => (
            <div key={line} className="w-full ps-9">
              {index === 0 && (
                <SceneMeta className="mt-8 block border-t border-(--mkt-line) pt-4">
                  Unchanged since version 3
                </SceneMeta>
              )}
              <p className="m-0 mt-3">{line}</p>
            </div>
          ))}
        </div>
      </div>
    </SceneRoot>
  )
}

function ChangeRow({ who, children }: { who: CastMember; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <SceneAvatar who={who} className="mt-0.5" />
      <p className="m-0">{children}</p>
    </div>
  )
}

export { VersionCompareScene }
