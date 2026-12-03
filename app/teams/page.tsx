import type { Metadata } from "next";

import landing from "@/components/landing/landing.module.css";
import { SiteShell } from "@/components/site/site-shell";
import { BrandScope } from "@/components/teams/brand";
import { Compose } from "@/components/teams/compose";
import { Demo } from "@/components/teams/demo";
import { TeamsHero } from "@/components/teams/hero";
import { Pilot } from "@/components/teams/pilot";
import { Story } from "@/components/teams/story";
import styles from "@/components/teams/teams.module.css";

export const metadata: Metadata = {
  title: "Honest UI for Teams",
  description:
    "Bring us one screen and we’ll rebuild it in your brand with Honest UI: one React screen, one branded theme, delivered as a pull request in your repo. $2,500 fixed scope.",
  alternates: { canonical: "/teams" },
};

const EMAIL = "connor@connorlove.com";

const CTA = "Tell me about your screen";

/** What the fee covers, as the landing page's big numbers. */
const covered = [
  {
    figure: "1",
    unit: "screen",
    text: "One existing route or bounded workflow, on your existing APIs and business logic.",
  },
  {
    figure: "1",
    unit: "pull request",
    text: "The rebuilt screen and your brand as an Honest UI theme, as editable source in your repo.",
  },
  {
    figure: "1",
    unit: "round",
    text: "One consolidated round of revisions against the agreed scope. We set the date together.",
  },
];

const excluded = [
  "New APIs or authentication",
  "Data migration",
  "A full-app redesign",
  "Ongoing maintenance",
  "Production deployment",
];

const ownership = [
  "The code lives in your repository, not a hosted service.",
  "You review the pull request and own the merge and deploy.",
  "I work with staging or sample data wherever possible.",
  "Honest UI itself stays free and MIT licensed.",
];

/**
 * Honest UI for Teams, built from the landing page's own parts: its hero, its
 * notes under a product, its theme band, its big numbers, and its close over
 * the footer's wave.
 */
export default function TeamsPage() {
  return (
    <SiteShell closing wide>
      <main className={styles.teams} id="main-content" tabIndex={-1}>
        <BrandScope>
          <TeamsHero cta={CTA} href="#teams-start" />

          <section aria-labelledby="teams-demo" className={styles.demo}>
            <h2 className="sr-only" id="teams-demo">
              One screen, before and after
            </h2>
            <Demo />
          </section>

          <Story />

          <section
            aria-labelledby="teams-pilot"
            className={`${landing.section} ${styles.pilot}`}
          >
            <div className={`${landing.proofIntro} ${styles.inkLead}`}>
              <h2 id="teams-pilot">One screen, fixed scope.</h2>
              <p>
                A small first project, so you can see how I work before anything
                bigger. Ask for more and watch the price.
              </p>
            </div>
            <Pilot
              covered={covered}
              excluded={excluded}
              ownership={ownership}
            />
          </section>

          <Compose email={EMAIL} />
        </BrandScope>
      </main>
    </SiteShell>
  );
}
