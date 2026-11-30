import type { Metadata } from "next"

import { InstallCommand } from "@/components/landing/install-command"
import { IntentLink } from "@/components/landing/intent-link"
import { FeatureSection, PublicContentLayout } from "@/components/public-content-layout"
import styles from "@/components/site/site.module.css"

export const metadata: Metadata = {
  title: "About Honest UI",
  description:
    "Learn who maintains Honest UI, what the project publishes, and how its source-first ownership model works.",
  alternates: { canonical: "/about" },
}

const deliveries = [
  {
    title: "Copied into your project",
    text: "A command-line tool adds the source files. From then on they are your application code.",
    command: "npx honestui@latest add button",
    links: [
      { label: "Components", href: "/docs/component-guide" },
      { label: "Product blocks", href: "/docs/product" },
      { label: "AI components", href: "/docs/ai" },
      { label: "Marketing sections", href: "/docs/marketing" },
      { label: "Animations", href: "/docs/animated" },
    ],
  },
  {
    title: "Imported from the package",
    text: "Collections with a maintained runtime or a large generated catalog stay in the npm package.",
    command: "npm install honestui",
    links: [
      { label: "Charts", href: "/docs/charts" },
      { label: "Icons", href: "/docs/icons" },
      { label: "Logos", href: "/docs/icons/logos" },
      { label: "Vectors", href: "/docs/icons/vectors" },
      { label: "Shaders", href: "/docs/shaders" },
    ],
  },
]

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

export default function AboutPage() {
  return (
    <PublicContentLayout
      description="Honest UI is an open-source React component project, created and maintained by Connor Love."
      title="Built to be changed."
      topic="About Honest UI"
    >
      <FeatureSection
        id="about-purpose"
        lead="Teams should own their interface code."
        title="Why Honest UI exists."
      >
        <div className={styles.columns}>
          <div>
            <h3>You get the files</h3>
            <p>Components arrive as source files in your project, not as a package you have to work around.</p>
          </div>
          <div>
            <h3>You can change them</h3>
            <p>Inspect, edit, rename, test, or remove anything. Once copied, it is your application code.</p>
          </div>
          <div>
            <h3>You make the final call</h3>
            <p>A library does not replace product decisions, and a copied component does not make every finished screen accessible by default.</p>
          </div>
        </div>
      </FeatureSection>

      <FeatureSection
        id="about-scope"
        lead="Some you copy. Some you import."
        title="What the project publishes."
      >
        <div className={styles.pair}>
          {deliveries.map((delivery) => (
            <div className={styles.surface} key={delivery.title}>
              <h3>{delivery.title}</h3>
              <p>{delivery.text}</p>
              <ul>
                {delivery.links.map((link) => (
                  <li key={link.href}>
                    <IntentLink href={link.href}>{link.label}</IntentLink>
                  </li>
                ))}
              </ul>
              <InstallCommand command={delivery.command} />
            </div>
          ))}
        </div>
      </FeatureSection>

      <FeatureSection
        id="about-maintenance"
        lead="Everything is on the record."
        title="Maintenance and accountability."
      >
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
      </FeatureSection>
    </PublicContentLayout>
  )
}
