import { SceneBar, SceneMeta, SceneRoot, SceneStatus } from "./parts"

/** A short request, and what comes back. Reads without knowing the API. */
function ApiResponseScene() {
  return (
    <SceneRoot className="grid @2xl:grid-cols-2">
      <div className="border-b-[0.5px] border-(--mkt-line) @2xl:border-e-[0.5px] @2xl:border-b-0">
        <SceneBar>
          <span className="[font-weight:500]">Request</span>
          <SceneMeta className="ms-auto">POST /v1/events</SceneMeta>
        </SceneBar>
        <pre className="m-0 overflow-hidden p-5 font-mono text-[0.8125rem] leading-6 whitespace-pre-wrap">
          <span className="text-(--mkt-accent-ink)">await</span>
          {` spool.send({
  type: `}
          <span className="text-(--mkt-ink-soft)">&quot;order.shipped&quot;</span>
          {`,
  to: `}
          <span className="text-(--mkt-ink-soft)">&quot;warehouse&quot;</span>
          {`,
  key: order.id,
  data: order,
})`}
        </pre>
      </div>
      <div className="bg-(--mkt-frame-inset)">
        <SceneBar>
          <span className="[font-weight:500]">Response</span>
          <SceneStatus status="approved" label="Delivered" className="ms-auto" />
        </SceneBar>
        <dl className="m-0 px-5 py-3">
          {[
            ["Attempts", "2"],
            ["Accepted", "41 ms after send"],
            ["Order", "After evt_1180"],
            ["Duplicates", "0"],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex justify-between gap-4 border-b-[0.5px] border-(--mkt-line) py-2.5 last:border-b-0"
            >
              <dt className="text-(--mkt-ink-soft)">{label}</dt>
              <dd className="m-0 tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </SceneRoot>
  )
}

export { ApiResponseScene }
