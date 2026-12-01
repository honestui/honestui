"use client"

import { useSyncExternalStore } from "react"

import styles from "@/components/privacy/privacy.module.css"
import { useAnalyticsState, writeAnalyticsPreference } from "@/components/site-analytics"

function browserName(agent: string) {
  if (/Edg\//.test(agent)) return "Edge"
  if (/OPR\//.test(agent)) return "Opera"
  if (/Firefox\/|FxiOS/.test(agent)) return "Firefox"
  if (/Chrome\/|CriOS/.test(agent)) return "Chrome"
  if (/Safari\//.test(agent)) return "Safari"
  return "Not recognized"
}

function systemName(agent: string) {
  if (/Android/.test(agent)) return "Android"
  if (/iPhone|iPad/.test(agent)) return "iOS"
  if (/Mac OS X/.test(agent)) return "macOS"
  if (/Windows/.test(agent)) return "Windows"
  if (/Linux/.test(agent)) return "Linux"
  return "Not recognized"
}

// Read once, so the snapshot does not change between renders.
let visit: { from: string; browser: string; system: string; size: string } | undefined

function readVisit() {
  if (!visit) {
    let from = "A typed address or bookmark"
    try {
      if (document.referrer) from = new URL(document.referrer).host
    } catch {
      // A referrer that is not a URL says nothing worth showing.
    }
    const agent = navigator.userAgent
    visit = {
      from,
      browser: browserName(agent),
      system: systemName(agent),
      size: /Mobi/.test(agent) ? "Phone" : "Computer or tablet",
    }
  }
  return visit
}

const subscribe = () => () => {}

/** This visit, as analytics see it. It is read in the browser, only to show it here. */
export function Receipt() {
  const state = useAnalyticsState()
  const seen = useSyncExternalStore(subscribe, readVisit, () => undefined)
  const off = state ? !state.enabled : false
  const status = !state
    ? "Loading your preference."
    : state.browserPrivacySignal
      ? "Analytics are disabled because your browser sends a privacy signal."
      : state.enabled
        ? "Aggregate traffic analytics are enabled."
        : "Aggregate traffic analytics are disabled."

  return (
    <section aria-labelledby="receipt-title" className={styles.receipt} data-off={off || undefined}>
      <h2 id="receipt-title">{off ? "Stopped." : "Your visit."}</h2>
      <dl>
        <div>
          <dt>Page</dt>
          <dd>/privacy</dd>
        </div>
        <div>
          <dt>You came from</dt>
          <dd>{seen?.from ?? " "}</dd>
        </div>
        <div>
          <dt>Browser</dt>
          <dd>{seen?.browser ?? " "}</dd>
        </div>
        <div>
          <dt>System</dt>
          <dd>{seen?.system ?? " "}</dd>
        </div>
        <div>
          <dt>Device</dt>
          <dd>{seen?.size ?? " "}</dd>
        </div>
        <div>
          <dt>Place</dt>
          <dd>Approximate</dd>
        </div>
        <div>
          <dt>This tab</dt>
          <dd>A random identifier</dd>
        </div>
        <div>
          <dt>Time here</dt>
          <dd>While you are active</dd>
        </div>
      </dl>
      <div className={styles.receiptFoot}>
        <p role="status">{status}</p>
        {/* Holds its place while the preference loads. */}
        <div>
          {state ? (
            <button
              disabled={state.browserPrivacySignal}
              onClick={() => writeAnalyticsPreference(!state.enabled)}
              type="button"
            >
              {state.enabled ? "Disable analytics" : "Enable analytics"}
            </button>
          ) : null}
        </div>
      </div>
    </section>
  )
}
