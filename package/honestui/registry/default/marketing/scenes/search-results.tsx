import { Search as SearchIcon } from "honestui/icons"

import { SceneMeta, SceneRoot, SceneStatus, type Status } from "./parts"

const RESULTS: { title: string; before: string; match: string; after: string; status: Status; note: string }[] = [
  {
    title: "Returns policy, EU",
    before: "…pay to the original method within ",
    match: "5 working days",
    after: " of the item…",
    status: "waiting",
    note: "v4",
  },
  {
    title: "Wholesale terms",
    before: "…credit notes issued in ",
    match: "5 working days",
    after: " of receipt…",
    status: "approved",
    note: "v11",
  },
  {
    title: "Support handbook",
    before: "…tell customers to allow ",
    match: "five days",
    after: " for a refund…",
    status: "approved",
    note: "v2",
  },
]

/** Search reads the text, so a phrase finds every document that promises it. */
function SearchResultsScene() {
  return (
    <SceneRoot>
      <div className="flex h-12 items-center gap-3 border-b-[0.5px] border-(--mkt-line) px-4">
        <SearchIcon className="size-4 text-(--mkt-ink-soft)" strokeWidth={1.5} />
        <span>
          refund within 5 days
          <span className="ms-px inline-block h-4 w-px translate-y-[3px] bg-(--mkt-accent)" />
        </span>
        <SceneMeta className="ms-auto tabular-nums">3 found</SceneMeta>
      </div>
      {RESULTS.map((result, index) => (
        <div
          key={result.title}
          className={
            index === 0
              ? "border-b-[0.5px] border-(--mkt-line) bg-(--mkt-frame-inset) px-4 py-3"
              : "border-b-[0.5px] border-(--mkt-line) px-4 py-3 last:border-b-0"
          }
        >
          <div className="flex items-center gap-2">
            <span className="truncate [font-weight:500]">{result.title}</span>
            <SceneMeta className="tabular-nums">{result.note}</SceneMeta>
            <SceneStatus status={result.status} className="ms-auto" />
          </div>
          <p className="m-0 truncate text-(--mkt-ink-soft)">
            {result.before}
            <span className="text-(--mkt-ink) [font-weight:500]">{result.match}</span>
            {result.after}
          </p>
        </div>
      ))}
    </SceneRoot>
  )
}

export { SearchResultsScene }
