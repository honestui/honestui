import { AgentAddresses } from "@/components/landing/agent-addresses"
import { CollectionWall } from "@/components/landing/collection-wall"
import { landingFonts } from "@/components/landing/fonts"
import { Hero } from "@/components/landing/hero"
import { LandingHeader } from "@/components/landing/landing-header"
import styles from "@/components/landing/landing.module.css"
import { Pullback } from "@/components/landing/pullback"
import { Proof } from "@/components/landing/proof"
import { Questions } from "@/components/landing/questions"
import { Retheme } from "@/components/landing/retheme"
import { Showcase } from "@/components/landing/showcase"
import { SiteFooter } from "@/components/site/site-footer"
import { SmoothScroll } from "@/components/landing/smooth-scroll"
import { SourceViewer } from "@/components/landing/source-viewer"
import { ADDRESSES, countTests, getAppSources, getCollections, getRecord, getSourceItems } from "@/components/landing/sources"
import { Start } from "@/components/landing/start"
import { StructuredData } from "@/components/landing/structured-data"
import { Tide } from "@/components/landing/tide"
import { SITE_DESCRIPTION, SITE_IMAGE, SITE_TITLE } from "@/globals/constants/site"
import { exampleId, HONEST_UI_EXAMPLES } from "@/lib/examples"

const SHOWN_EXAMPLES: Record<string, { label: string; description: string }> = {
  "creative-studio": {
    label: "Studio",
    description: "A design studio’s site with products you can turn and open.",
  },
  "inventory-orders": {
    label: "Orders",
    description: "Orders, stock, and deliveries for a pottery shop.",
  },
  "agent-observability": {
    label: "Observability",
    description: "A full day of agent runs. Open any run and replay it.",
  },
  "coding-agent-session": {
    label: "Coding agent",
    description: "Follow an agent’s changes, terminal, and tests as it fixes a bug.",
  },
  "project-board": {
    label: "Projects",
    description: "A board and timeline that show what each task is waiting for.",
  },
  "analytics-dashboard": {
    label: "Analytics",
    description: "A store dashboard with filters, comparisons, and linked charts.",
  },
}

/** A word that rises out of its own line when the page opens. */
export async function LandingPage() {
  const [sources, collections, appSources, record, tests] = await Promise.all([
    getSourceItems(),
    getCollections(),
    getAppSources(),
    getRecord(),
    countTests(),
  ])

  const examples = Object.entries(SHOWN_EXAMPLES).flatMap(([id, shown]) => {
    const example = HONEST_UI_EXAMPLES.find((entry) => exampleId(entry) === id)
    return example
      ? [{ id, ...shown, name: example.name, href: example.previewHref, alt: example.previewImageAlt, source: appSources[id] }]
      : []
  })

  return (
    <div className={`${styles.page} ${styles.wide} ${landingFonts}`}>
      <StructuredData collections={collections} description={SITE_DESCRIPTION} image={SITE_IMAGE} title={SITE_TITLE} />
      <SmoothScroll />
      <LandingHeader />
      <main id="main-content" tabIndex={-1}>
        <Hero />

        <Showcase
          items={examples}
          title={`${HONEST_UI_EXAMPLES.length} complete apps built with Honest\u00a0UI.`}
        />

        <section aria-labelledby="own-title" className={styles.section}>
          <div className={styles.intro}>
            <h2 id="own-title">Own the interface you <span className={styles.serif}>ship.</span></h2>{" "}
            <p>
              <span>One command puts the code in your project.</span>{" "}
              <span>Flip a switch to edit it.</span>
            </p>
          </div>
          <SourceViewer items={sources} />
          <div className={styles.notes}>
            <div>
              <p aria-hidden="true" className={styles.noteSpecimen}>
                <del>rounded-md</del>
                <ins>rounded-full</ins>
              </p>
              <h3>Change anything</h3>
              <p>Edit the styles, the behavior, or the name. It is your file, so there is nothing to override.</p>
            </div>
            <div>
              <p aria-hidden="true" className={styles.noteSpecimen}>
                <span>honestui/charts</span>
                <span>honestui/icons</span>
                <span>honestui/shaders</span>
              </p>
              <h3>Import the rest</h3>
              <p>Charts, icons, and shaders come from one npm package. Import only the ones you use.</p>
            </div>
            <div>
              <p aria-hidden="true" className={styles.noteSpecimen}>
                <kbd>Tab</kbd>
                <kbd>Space</kbd>
                <kbd>Esc</kbd>
              </p>
              <h3>Keyboard and focus included</h3>
              <p>Interactive pieces are built on native HTML and Base UI, so they work without a mouse from the first install.</p>
            </div>
          </div>
        </section>

        <section aria-labelledby="theme-title" className={styles.theme}>
          <Tide />
          <div className={styles.themeInner}>
            <div className={styles.intro}>
              <h2 id="theme-title">Make it match your <span className={styles.serif}>brand.</span></h2>{" "}
              <p>Pick a color and every component follows.</p>
            </div>
            <Retheme />
          </div>
        </section>

        <section aria-labelledby="collections-title" className={styles.section}>
          <Pullback>
            <h2 id="collections-title">
              <span className="sr-only">Honest UI component previews: </span>
              From one button to a whole <span className={styles.serif}>product.</span>
            </h2>{" "}
            <p>
              <span>Eight collections, made to work together.</span>{" "}
              <span data-hint="">It works, too. Invite someone.</span>
            </p>
          </Pullback>
          <CollectionWall collections={collections} />
        </section>

        <section aria-labelledby="developers-title" className={styles.section}>
          <div className={styles.addressIntro}>
            <h2 id="developers-title">
              <span className="sr-only">Developer Resources: </span>
              Ready for your coding <span className={styles.serif}>agent.</span>
            </h2>{" "}
            <p>Four ways to find components and get the code. No account or API&nbsp;key needed.</p>
          </div>
          <AgentAddresses items={ADDRESSES} />
        </section>

        <section aria-labelledby="proof-title" className={styles.section}>
          <div className={styles.proofIntro}>
            <h2 id="proof-title">
              <span>Don’t take our word.</span> <span className={styles.serif}>Check.</span>
            </h2>
            <p>Two of these are measured in your browser as you read. The others are counted, with their source linked.</p>
          </div>
          <Proof record={record} tests={tests} />
        </section>

        <section aria-labelledby="questions-title" className={styles.section}>
          <div className={styles.faq}>
            <h2 id="questions-title">
              <span>Good questions.</span> <span><span className={styles.serif}>Honest</span> answers.</span>
            </h2>
            <Questions />
          </div>
        </section>

        <Start />
      </main>

      <SiteFooter />
    </div>
  )
}
