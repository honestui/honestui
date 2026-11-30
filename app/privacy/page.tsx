import type { Metadata } from "next"

import { ContentSection, FeatureSection, PublicContentLayout } from "@/components/public-content-layout"
import { AnalyticsPreferences } from "@/components/site-analytics"
import styles from "@/components/site/site.module.css"

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "How Honest UI uses aggregate analytics and stores local preferences.",
  alternates: {
    canonical: "/privacy",
  },
}

export default function PrivacyPage() {
  return (
    <PublicContentLayout
      description="Honest UI counts visits in aggregate. Read what that includes, and turn it off if you like."
      note="Last updated August 10, 2026"
      title="Privacy in plain words."
    >
      <AnalyticsPreferences />

      <FeatureSection
        id="privacy-summary"
        lead="Vercel Web Analytics, for aggregate traffic statistics."
        title="Privacy-focused analytics."
      >
        <ul className={styles.nots}>
          <li>No analytics cookies</li>
          <li>No session recording</li>
          <li>No advertising trackers</li>
        </ul>
      </FeatureSection>

      <div className={styles.rows}>
        <ContentSection id="analytics-data" title="What analytics collect">
          <p>
            Vercel Analytics measures page visits and technical context such as route, referrer, device, browser, and approximate location. Honest UI removes query strings and URL fragments before an event is sent.
          </p>
          <p>
            Vercel states that its daily visitor hash cannot track a visitor between different days or websites and that visitor session identifiers are discarded after 24 hours.
          </p>
        </ContentSection>

        <ContentSection id="privacy-storage" title="Local storage and retention">
          <p>
            If you disable analytics, Honest UI stores that preference in your browser. The documentation also stores interface preferences, including the sidebar and theme customizer. These preferences stay on your device and are not analytics events.
          </p>
          <p>
            Vercel controls retention for its aggregated analytics service. Review the{" "}
            <a href="https://vercel.com/docs/analytics/privacy-policy" rel="noreferrer" target="_blank">
              Vercel Analytics privacy documentation
              <span className="sr-only"> (opens in a new tab)</span>
            </a>{" "}
            for their current practices.
          </p>
        </ContentSection>

        <ContentSection id="privacy-control" title="Change or clear your choice">
          <p>
            Use the control above at any time. Disabling analytics stops new analytics events and remains in effect on this browser. Honest UI also disables analytics when your browser sends Global Privacy Control or Do Not Track.
          </p>
          <p>
            For a privacy question, open a{" "}
            <a href="https://github.com/honestui/honestui/issues/new" rel="noreferrer" target="_blank">
              GitHub issue
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            . Do not include personal or sensitive information in a public issue.
          </p>
        </ContentSection>
      </div>
    </PublicContentLayout>
  )
}
