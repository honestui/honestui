import type { Metadata } from "next"

import landing from "@/components/landing/landing.module.css"
import { FeatureSection, PublicContentLayout } from "@/components/public-content-layout"
import styles from "@/components/site/site.module.css"

export const metadata: Metadata = {
  title: "Contact Honest UI",
  description:
    "Contact Honest UI about bugs, documentation, contributions, package questions, or security vulnerabilities.",
  alternates: { canonical: "/contact" },
}

const routes = [
  {
    id: "contact-public",
    title: "Bugs, documentation, and questions",
    text: "Search the existing GitHub issues first. If yours is new, open one.",
    action: "Open an issue",
    href: "https://github.com/honestui/honestui/issues/new",
  },
  {
    id: "contact-security",
    title: "Report a security vulnerability privately",
    text: "Use GitHub’s private reporting. Do not use a public issue, discussion, or pull request. The security policy explains supported versions and disclosure.",
    action: "Report privately",
    href: "https://github.com/honestui/honestui/security/advisories/new",
  },
  {
    id: "contact-contributions",
    title: "Propose a contribution",
    text: "Small fixes can go straight to a pull request. For a large change or a new component, open an issue first. The guide lists local setup, required checks, and accessibility expectations.",
    action: "Read the guide",
    href: "https://github.com/honestui/honestui/blob/main/CONTRIBUTING.md",
  },
]

export default function ContactPage() {
  return (
    <PublicContentLayout
      description="Product, package, and documentation questions are answered in public on GitHub. Security reports have a private path."
      title="Get in touch."
      topic="Contact Honest UI"
    >
      <div className={styles.routes}>
        {routes.map((route, index) => (
          <section aria-labelledby={route.id} className={styles.surface} key={route.id}>
            <h2 id={route.id}>{route.title}</h2>
            <p>{route.text}</p>
            <a className={index === 0 ? landing.inkButton : styles.quietButton} href={route.href}>
              {route.action}
            </a>
          </section>
        ))}
      </div>

      <FeatureSection
        id="contact-report"
        lead="It should be easy to reproduce and safe to share."
        title="Write a useful report."
      >
        <div className={styles.lists}>
          <div>
            <h3>Include in an issue</h3>
            <ul>
              <li>Your Honest UI, React, and Node.js versions</li>
              <li>The command or component involved</li>
              <li>Steps to reproduce it, and the result you expected</li>
              <li>A small repository or code example, if it depends on your setup</li>
            </ul>
          </div>
          <div>
            <h3>Leave out of anything public</h3>
            <ul>
              <li>Access tokens, and secrets in logs or screenshots</li>
              <li>Private repository content and unpublished source</li>
              <li>Personal data and customer information</li>
              <li>Security-sensitive details</li>
            </ul>
          </div>
          <div>
            <h3>Include in a security report</h3>
            <ul>
              <li>A clear description</li>
              <li>The affected versions</li>
              <li>Steps to reproduce it, or a proof of concept</li>
              <li>The impact you believe it has</li>
            </ul>
          </div>
        </div>
      </FeatureSection>
    </PublicContentLayout>
  )
}
