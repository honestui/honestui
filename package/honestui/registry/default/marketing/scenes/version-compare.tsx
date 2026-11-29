import { cn } from "@/lib/utils"

import { SceneAvatar, SceneChange, SceneMeta, SceneRoot, type CastMember } from "./parts"

const VERSIONS: { label: string; note: string; who: CastMember; when: string }[] = [
  { label: "Version 4", note: "2 changes", who: "jonas", when: "Today, 9:12" },
  { label: "Version 3", note: "Approved", who: "ines", when: "18 Sep" },
  { label: "Version 2", note: "Approved", who: "tomas", when: "2 Jun" },
  { label: "Version 1", note: "First draft", who: "jonas", when: "11 May" },
]

/** What changed, who changed it, and every version before it. */
function VersionCompareScene() {
  return (
    <SceneRoot className="grid @xl:grid-cols-[13rem_minmax(0,1fr)]">
      <div className="hidden border-e-[0.5px] border-(--mkt-line) bg-(--mkt-frame-inset) p-3 @xl:block">
        {VERSIONS.map((version, index) => (
          <div
            key={version.label}
            className={cn(
              "flex items-center gap-2.5 rounded-[8px] px-2.5 py-2.5 leading-4",
              index === 0 && "bg-(--mkt-frame) shadow-[0_0_0_0.5px_var(--mkt-line-strong)]"
            )}
          >
            <SceneAvatar who={version.who} />
            <span className="min-w-0">
              <span className="block [font-weight:500]">{version.label}</span>
              <span className="block truncate text-[0.75rem] text-(--mkt-ink-soft)">
                {version.note} · {version.when}
              </span>
            </span>
          </div>
        ))}
      </div>
      <div className="p-6 @xl:p-8">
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
