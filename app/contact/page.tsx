import type { Metadata } from "next"

import styles from "@/components/contact/contact.module.css"
import { CopyAddress } from "@/components/contact/copy-address"
import { DotArt, type Art } from "@/components/contact/dot-art"
import { Postmark } from "@/components/contact/postmark"
import landing from "@/components/landing/landing.module.css"
import { Tide } from "@/components/landing/tide"
import { SiteShell } from "@/components/site/site-shell"

export const metadata: Metadata = {
  title: "Contact Honest UI",
  description:
    "Contact Honest UI about bugs, documentation, contributions, package questions, or security vulnerabilities, or email Connor Love.",
  alternates: { canonical: "/contact" },
}

const EMAIL = "connor@connorlove.com"

const cards: {
  id: string
  art: Art
  title: string
  text: string
  lists: { title: string; items: string[] }[]
  action: string
  href: string
}[] = [
  {
    id: "contact-public",
    art: "bug",
    title: "Bugs, documentation, and questions.",
    text: "Search the existing GitHub issues first. If yours is new, open one.",
    lists: [
      {
        title: "Include",
        items: [
          "Your Honest UI, React, and Node.js versions",
          "The command or component involved",
          "Steps to reproduce it, and the result you expected",
          "A small repository or code example, if it depends on your setup",
        ],
      },
      {
        title: "Leave out of anything public",
        items: [
          "Access tokens, and secrets in logs or screenshots",
          "Private repository content and unpublished source",
          "Personal data and customer information",
          "Security-sensitive details",
        ],
      },
    ],
    action: "Open an issue",
    href: "https://github.com/honestui/honestui/issues/new",
  },
  {
    id: "contact-security",
    art: "lock",
    title: "Security, in private.",
    text: "Use GitHub’s private reporting. Do not use a public issue, discussion, or pull request. The security policy explains supported versions and disclosure.",
    lists: [
      {
        title: "Include",
        items: [
          "A clear description",
          "The affected versions",
          "Steps to reproduce it, or a proof of concept",
          "The impact you believe it has",
        ],
      },
    ],
    action: "Report privately",
    href: "https://github.com/honestui/honestui/security/advisories/new",
  },
  {
    id: "contact-contributions",
    art: "branch",
    title: "Something you made.",
    text: "Small fixes can go straight to a pull request. For a large change or a new component, open an issue first.",
    lists: [
      {
        title: "In the guide",
        items: ["Local setup", "Required checks", "Accessibility expectations"],
      },
    ],
    action: "Read the guide",
    href: "https://github.com/honestui/honestui/blob/main/CONTRIBUTING.md",
  },
]

export default function ContactPage() {
  return (
    <SiteShell>
      <main className={styles.contact} id="main-content">
        <header className={styles.hero}>
          <Tide />
          <div className={styles.heroCopy}>
            <h1>
              <span className="sr-only">Contact Honest UI: </span>Get in touch.
            </h1>
            <p>Product, package, and documentation questions go in public GitHub issues. Security reports have a private path. And there is always email.</p>
          </div>
          <div className={styles.post}>
            <div className={styles.stamp}>
              <img alt="Connor Love on a postage stamp." fetchPriority="high" height={900} src="/about/connor-head.webp" width={720} />
            </div>
            <Postmark />
          </div>
        </header>

        <div className={styles.cards}>
          {cards.map((card) => (
            <section aria-labelledby={card.id} className={styles.card} data-card={card.art} key={card.id}>
              <div className={styles.message}>
                <h2 id={card.id}>{card.title}</h2>
                <p>{card.text}</p>
                <a className={styles.action} href={card.href}>
                  {card.action}
                </a>
              </div>
              <div className={styles.side}>
                <div className={styles.smallStamp}>
                  <DotArt name={card.art} />
                </div>
                <div className={styles.lists}>
                  {card.lists.map((list) => (
                    <div key={list.title}>
                      <h3>{list.title}</h3>
                      <ul>
                        {list.items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          ))}
        </div>

        <section aria-labelledby="contact-email" className={styles.mail}>
          <div className={styles.envelope}>
            <span aria-hidden="true" className={styles.flap} />
            <span aria-hidden="true" className={styles.inside} />
            <div className={styles.letter}>
              <h2 id="contact-email">Or just email me.</h2>
              <p>If you would rather not open an issue, report privately, or read a guide, write to me. I’m Connor, and I make Honest UI.</p>
              <a className={styles.address} href={`mailto:${EMAIL}`}>
                {EMAIL}
              </a>
              <div className={styles.letterActions}>
                <a className={landing.inkButton} data-label="Write an email" href={`mailto:${EMAIL}`}>
                  Write an email
                </a>
                <CopyAddress address={EMAIL} />
              </div>
            </div>
            <span aria-hidden="true" className={styles.pocket} />
          </div>
        </section>
      </main>
    </SiteShell>
  )
}
