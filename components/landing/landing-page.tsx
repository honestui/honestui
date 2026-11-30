import { ArrowRight } from "honestui/icons"

import { AgentSamples } from "@/components/landing/agent-samples"
import { CollectionWall } from "@/components/landing/collection-wall"
import { InstallCommand } from "@/components/landing/install-command"
import { HERO_ACTIONS_ID } from "@/components/landing/hero-actions"
import { IntentLink } from "@/components/landing/intent-link"
import { LandingHeader } from "@/components/landing/landing-header"
import styles from "@/components/landing/landing.module.css"
import { Retheme } from "@/components/landing/retheme"
import { Showcase } from "@/components/landing/showcase"
import { SiteFooter } from "@/components/site/site-footer"
import { SmoothScroll } from "@/components/landing/smooth-scroll"
import { SourceViewer } from "@/components/landing/source-viewer"
import { getAgentSamples, getCollections, getRecord, getSourceItems } from "@/components/landing/sources"
import { Tide } from "@/components/landing/tide"
import { exampleId, HONEST_UI_EXAMPLES } from "@/lib/examples"

const SHOWN_EXAMPLES: Record<string, { label: string; description: string }> = {
  "analytics-dashboard": {
    label: "Analytics",
    description: "A store dashboard with filters, comparisons, and linked charts.",
  },
  "project-board": {
    label: "Projects",
    description: "A board and timeline that show what each task is waiting for.",
  },
  "coding-agent-session": {
    label: "Coding agent",
    description: "Follow an agent’s changes, terminal, and tests as it fixes a bug.",
  },
  "inventory-orders": {
    label: "Orders",
    description: "Orders, stock, and deliveries for a pottery shop.",
  },
  "agent-observability": {
    label: "Observability",
    description: "A full day of agent runs. Open any run and replay it.",
  },
  "creative-studio": {
    label: "Studio",
    description: "A design studio’s site with products you can turn and open.",
  },
}

/** A word that rises out of its own line when the page opens. */
function Word({ children }: { children: string }) {
  return (
    <span className={styles.word}>
      <span>{children}</span>
    </span>
  )
}

export async function LandingPage() {
  const [sources, collections, agentSamples, record] = await Promise.all([
    getSourceItems(),
    getCollections(),
    getAgentSamples(),
    getRecord(),
  ])

  const examples = Object.entries(SHOWN_EXAMPLES).flatMap(([id, shown]) => {
    const example = HONEST_UI_EXAMPLES.find((entry) => exampleId(entry) === id)
    return example
      ? [{ id, ...shown, name: example.name, href: example.previewHref, alt: example.previewImageAlt }]
      : []
  })

  return (
    <div className={styles.page}>
      <SmoothScroll />
      <LandingHeader />
      <main id="main-content" tabIndex={-1}>
        <div className={styles.hero}>
          <Tide />
          <section aria-labelledby="hero-title" className={styles.heroCopy}>
            <h1 id="hero-title">
              <span className="sr-only">Honest UI: </span>
              <span>
                <Word>Good</Word> <Word>interfaces.</Word>
              </span>{" "}
              <span>
                <Word>Honest</Word> <Word>code.</Word>
              </span>
            </h1>
            <p>
              <span>Open-source React components you add with one command.</span>{" "}
              <span>The code goes into your project, so you can change anything.</span>
            </p>
            <div className={styles.actions} id={HERO_ACTIONS_ID}>
              <IntentLink className={styles.seaButton} href="/docs/get-started">
                Get started
              </IntentLink>
              <InstallCommand sea />
            </div>
          </section>
        </div>

        <Showcase
          items={examples}
          title={`${HONEST_UI_EXAMPLES.length} complete apps built with Honest\u00a0UI.`}
        />

        <section aria-labelledby="own-title" className={styles.section}>
          <div className={styles.intro}>
            <h2 id="own-title">Own the interface you ship.</h2>{" "}
            <p>
              <span>One command puts the code in your project.</span>{" "}
              <span>Flip a switch to edit it.</span>
            </p>
          </div>
          <SourceViewer items={sources} />
          <div className={styles.notes}>
            <div>
              <h3>Change anything</h3>
              <p>Edit the styles, the behavior, or the name. It is your file, so there is nothing to override.</p>
            </div>
            <div>
              <h3>Import the rest</h3>
              <p>Charts, icons, and shaders come from one npm package. Import only the ones you use.</p>
            </div>
            <div>
              <h3>Start with the basics done</h3>
              <p>Keyboard support, focus, and common states are built in. You bring the content and the final checks.</p>
            </div>
          </div>
        </section>

        <section aria-labelledby="theme-title" className={styles.theme}>
          <Tide />
          <div className={styles.themeInner}>
            <div className={styles.intro}>
              <h2 id="theme-title">Make it match your brand.</h2>{" "}
              <p>Pick a color and the whole page follows.</p>
            </div>
            <Retheme />
          </div>
        </section>

        <section aria-labelledby="collections-title" className={styles.section}>
          <div className={styles.intro}>
            <h2 id="collections-title">
              <span className="sr-only">Honest UI component previews: </span>
              From one button to a whole product.
            </h2>{" "}
            <p>Eight collections, made to work together.</p>
          </div>
          <CollectionWall collections={collections} />
        </section>

        <section aria-labelledby="developers-title" className={styles.section}>
          <div className={styles.intro}>
            <h2 id="developers-title">
              <span className="sr-only">Developer Resources: </span>
              Ready for your coding agent.
            </h2>{" "}
            <p>
              <span>It can find components and get the code.</span>{" "}
              <span>No account or API&nbsp;key needed.</span>
            </p>
          </div>
          <AgentSamples items={agentSamples} />
          <div className={styles.agentLinks}>
            <IntentLink className={styles.textLink} href="/developers">
              All developer resources
              <ArrowRight aria-hidden="true" />
            </IntentLink>
          </div>
        </section>

        <section aria-labelledby="start-title" className={styles.start}>
          <h2 id="start-title">Start with one component.</h2>
          <p>Free and open source under the MIT license.</p>
          <div className={styles.actions}>
            <IntentLink className={styles.seaButton} href="/docs/get-started">
              Get started
            </IntentLink>
            <InstallCommand sea />
          </div>
          {record ? (
            <ul className={styles.record}>
              <li>{record.downloads} npm downloads last month</li>
              <li>
                {record.releases} releases since {record.since}
              </li>
            </ul>
          ) : null}
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
