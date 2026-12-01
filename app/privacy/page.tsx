import type { Metadata } from "next"
import type { ReactNode } from "react"

import { IntentLink } from "@/components/landing/intent-link"
import { Tide } from "@/components/landing/tide"
import styles from "@/components/privacy/privacy.module.css"
import { Receipt } from "@/components/privacy/receipt"
import { SiteShell } from "@/components/site/site-shell"

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "What Honest UI counts when you visit, what stays in your browser, what the AI playground sends, and how to turn analytics off.",
  alternates: {
    canonical: "/privacy",
  },
}

const absent = ["analytics cookies", "session recording", "advertising trackers", "accounts"]

const counted: { title: string; text: ReactNode }[] = [
  {
    title: "Vercel Web Analytics",
    text: (
      <>
        <p>
          Receives the page, the referrer, and technical context such as your browser, device, and approximate location. Honest UI removes query strings and fragments from the page address first.
        </p>
        <p>
          Vercel states that its daily visitor hash cannot follow you between days or websites, and that session identifiers are discarded after 24 hours. Its{" "}
          <a href="https://vercel.com/docs/analytics/privacy-policy">analytics privacy documentation</a> covers retention.
        </p>
      </>
    ),
  },
  {
    title: "ScopeKit",
    text: (
      <>
        <p>
          Served from collect.connorlove.com. Receives the page path, the referrer, any campaign tags in the link you followed, the time, and roughly how long the page was in use.
        </p>
        <p>It sets no cookie. A random identifier ties together the pages you open in one tab, and your browser drops it when that tab closes.</p>
      </>
    ),
  },
]

const kept = [
  { what: "Your analytics choice", where: "Local storage", how: "Only if you turn analytics off" },
  { what: "Light or dark", where: "Local storage", how: "Until you clear it" },
  { what: "Theme customizer", where: "Local storage", how: "Until you clear it" },
  { what: "Playground model", where: "Local storage", how: "Until you clear it" },
  { what: "Docs sidebar, open or closed", where: "A cookie", how: "Seven days" },
  { what: "Signup example answers", where: "Session storage", how: "Until you close the tab" },
]

const sent = [
  {
    title: "AI playground",
    text: "Your messages go through this site’s server to OpenAI or Google, whichever model you picked. This site does not save them. What those companies keep is up to their own policies, so leave out anything private.",
  },
  {
    title: "Maps in the playground",
    text: "A place name is looked up with OpenStreetMap through this site’s server, and the answer is held in memory for up to a day. Map images load from OpenFreeMap or the U.S. Geological Survey, which see your IP address.",
  },
  {
    title: "Example photos",
    text: "Some documentation examples load photos from Unsplash, which sees your IP address.",
  },
  {
    title: "Rate limits",
    text: "The public API and the playground hold IP addresses in server memory to count recent requests. They are not written to a database.",
  },
]

export default function PrivacyPage() {
  return (
    <SiteShell>
      <main className={styles.privacy} id="main-content">
        <div className={styles.hero}>
          <Tide />
          <header className={styles.heroCopy}>
            <h1>Privacy in plain words.</h1>
            <p>Honest UI counts visits. This is what it sees of yours, and where to turn it off.</p>
            <p className={styles.updated}>
              Last updated <time dateTime="2026-11-30">November 30, 2026</time>
            </p>
          </header>
          <Receipt />
        </div>

        <section aria-labelledby="privacy-absent" className={styles.part}>
          <h2 className="sr-only" id="privacy-absent">
            What is not here
          </h2>
          <ul className={styles.absent}>
            {absent.map((thing) => (
              <li key={thing}>
                No <span>{thing}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="analytics-data" className={styles.part}>
          <h2 id="analytics-data">What is counted.</h2>
          <div className={styles.counted}>
            {counted.map((service) => (
              <div key={service.title}>
                <h3>{service.title}</h3>
                {service.text}
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="privacy-storage" className={styles.part}>
          <h2 id="privacy-storage">What stays with you.</h2>
          <p className={styles.lead}>Saved by your browser, on your device. None of it is an analytics event.</p>
          <ul className={styles.rows}>
            {kept.map((item) => (
              <li key={item.what}>
                <h3>{item.what}</h3>
                <p>{item.where}</p>
                <p>{item.how}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="privacy-sent" className={styles.part}>
          <h2 id="privacy-sent">What leaves when you use it.</h2>
          <p className={styles.lead}>Only if you open these parts of the site.</p>
          <ul className={styles.sent}>
            {sent.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="privacy-control" className={styles.choice}>
          <h2 id="privacy-control">Your choice holds.</h2>
          <div>
            <p>
              The button on the receipt stops both services in this browser until you change it. Honest UI also stops them on its own when your browser sends Global Privacy Control or Do Not Track.
            </p>
            <p>
              Clearing this site’s data in your browser removes everything in that list, including a choice to turn analytics off.
            </p>
            <p>
              Questions? Email <a href="mailto:connor@connorlove.com">connor@connorlove.com</a> or see <IntentLink href="/contact">other ways to get in touch</IntentLink>.
            </p>
          </div>
        </section>
      </main>
    </SiteShell>
  )
}
