import type { Metadata } from "next"

import styles from "@/components/about/about.module.css"
import { articles, deliveries, path, profiles, reasons, works } from "@/components/about/content"
import { Door } from "@/components/about/door"
import { Shelf } from "@/components/about/shelf"
import { IntentLink } from "@/components/landing/intent-link"
import { Tide } from "@/components/landing/tide"
import { SiteShell } from "@/components/site/site-shell"

export const metadata: Metadata = {
  title: "About Honest UI",
  description:
    "Meet Connor Love, who makes Honest UI, and learn what the project publishes and how its source-first ownership model works.",
  alternates: { canonical: "/about" },
}

const facts = [
  {
    label: "Maintainer",
    value: <a href="https://connorlove.com">Connor Love</a>,
    note: "Creator and maintainer, named in the site metadata and the public repository.",
  },
  {
    label: "License",
    value: <a href="https://github.com/honestui/honestui/blob/main/LICENSE">MIT</a>,
    note: "Open source. There is no warranty.",
  },
  {
    label: "Source",
    value: <a href="https://github.com/honestui/honestui">GitHub</a>,
    note: "Changes, release history, contribution guidance, and the security policy are kept with the code.",
  },
  {
    label: "Support",
    value: <IntentLink href="/contact">Public issues</IntentLink>,
    note: "Anyone can report a bug or a documentation problem. There is no paid support, response-time guarantee, or certification.",
  },
  {
    label: "Security",
    value: <a href="https://github.com/honestui/honestui/security/advisories/new">Private reports</a>,
    note: "Suspected vulnerabilities use GitHub’s private reporting, so sensitive details stay out of public issues.",
  },
]

const dates = new Intl.DateTimeFormat("en-US", { day: "numeric", month: "long", timeZone: "UTC", year: "numeric" })

export default function AboutPage() {
  return (
    <SiteShell>
      <main className={styles.about} id="main-content">
        <header className={styles.hero}>
          <Tide />
          <div className={styles.name}>
            <h1>
              <span className="sr-only">About Honest UI, made by </span>
              <span>Connor</span> <span>Love</span>
            </h1>
            <div className={styles.portrait}>
              <img
                alt="Connor Love, smiling, in glasses and a red Ohio State pullover."
                fetchPriority="high"
                height={2464}
                src="/about/connor-front.webp"
                width={1100}
              />
            </div>
          </div>
          <p className={styles.heroLead}>makes Honest UI, an <span className={styles.whole}>open-source</span> React component project.</p>
          <p className={styles.heroNote}>Self-taught designer and developer in Columbus, Ohio.</p>
        </header>

        <section aria-labelledby="about-story" className={styles.story}>
          <h2 className="sr-only" id="about-story">
            In Connor’s words
          </h2>
          <blockquote cite="https://www.connorlove.com">
            <p>
              I taught myself to code by building things. I still work that way, and I care about how a product looks, how it feels, and how it holds up once real people use it.
            </p>
          </blockquote>
        </section>

        <section aria-labelledby="about-purpose" className={styles.part}>
          <div className={styles.heading}>
            <h2 id="about-purpose">Teams should own their interface code.</h2>
            <p>That is why Honest UI exists.</p>
          </div>
          <ul className={styles.reasons}>
            {reasons.map((reason) => (
              <li key={reason.title}>
                <h3>{reason.title}</h3>
                <p>{reason.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="about-scope" className={styles.part}>
          <div className={styles.heading}>
            <h2 id="about-scope">Some you copy. Some you import.</h2>
          </div>
          <div className={styles.deliveries}>
            {deliveries.map((delivery) => (
              <div key={delivery.title}>
                <h3>{delivery.title}</h3>
                <ul>
                  {delivery.links.map((link) => (
                    <li key={link.href}>
                      <IntentLink href={link.href}>{link.label}</IntentLink>
                    </li>
                  ))}
                </ul>
                <p>{delivery.text}</p>
                <code>{delivery.command}</code>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="about-maintenance" className={styles.part}>
          <div className={styles.heading}>
            <h2 id="about-maintenance">Everything is on the record.</h2>
          </div>
          <dl className={styles.facts}>
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
                <dd>{fact.note}</dd>
              </div>
            ))}
          </dl>
          <p className={styles.footnote}>
            The repository, documentation, package metadata, and deployed machine-readable files are the sources of truth for what Honest UI can do today.
          </p>
        </section>

        <section aria-labelledby="about-room" className={styles.visit}>
          <div className={styles.heading}>
            <h2 id="about-room">Come in.</h2>
            <p>Connor’s portfolio is also a room. The desk, the keyboard, and the books are modeled on the real ones.</p>
          </div>
          <Door />
        </section>

        <section aria-labelledby="about-books" className={styles.part}>
          <div className={styles.heading}>
            <h2 id="about-books">On the shelf.</h2>
            <p>“The shelf contains books I’ve actually read and that helped me learn.”</p>
          </div>
          <Shelf />
        </section>

        <section aria-labelledby="about-work" className={styles.part}>
          <div className={styles.heading}>
            <h2 id="about-work">Also made by Connor.</h2>
            <p>“I handle both the design and the code, so nothing gets lost between the idea and what ships.”</p>
          </div>
          <ul className={styles.works}>
            {works.map((work) => (
              <li key={work.name}>
                <a href={work.href}>
                  <span className={styles.shot}>
                    <img alt={work.alt} decoding="async" height={1080} loading="lazy" src={work.image} width={1920} />
                  </span>
                  <h3>{work.name}</h3>
                  <p>{work.text}</p>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="about-path" className={styles.part}>
          <div className={styles.heading}>
            <h2 id="about-path">So far.</h2>
          </div>
          <ol className={styles.path}>
            {path.map((step) => (
              <li key={step.what}>
                <span className={styles.when}>{step.when}</span>
                <h3>{step.what}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="about-writing" className={styles.part}>
          <div className={styles.heading}>
            <h2 id="about-writing">Writing.</h2>
            <p>On building software alongside AI: “learning, building, and figuring out where I fit.” New posts on Substack every Thursday.</p>
          </div>
          <ul className={styles.writing}>
            {articles.map((article) => (
              <li key={article.href}>
                <a href={article.href}>
                  <div>
                    <h3>{article.title}</h3>
                    <p>{article.text}</p>
                  </div>
                  <time dateTime={article.date}>{dates.format(new Date(article.date))}</time>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="about-hello" className={styles.hello}>
          <div>
            <h2 id="about-hello">Say hello.</h2>
            <ul>
              {profiles.map((profile) => (
                <li key={profile.href}>
                  <a href={profile.href} rel={profile.label === "Book a call" ? undefined : "me"}>
                    {profile.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className={styles.back}>
            <img
              alt="Connor from behind, sitting in a wicker chair and looking off to the left."
              decoding="async"
              height={1360}
              loading="lazy"
              src="/about/connor-back.webp"
              width={1500}
            />
          </div>
        </section>
      </main>
    </SiteShell>
  )
}
