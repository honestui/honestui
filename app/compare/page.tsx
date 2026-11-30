import type { Metadata } from "next";

import { IntentLink } from "@/components/landing/intent-link";
import landing from "@/components/landing/landing.module.css";
import { FeatureSection } from "@/components/public-content-layout";
import { Masthead } from "@/components/site/masthead";
import styles from "@/components/site/site.module.css";
import { getPublishedComparisons } from "@/lib/comparisons";
import { absoluteUrl } from "@/lib/utils";

const pageTitle = "Compare Honest UI with other React UI libraries";
const pageDescription =
  "Compare HonestUI with other React libraries by source ownership, installation, styling, accessibility, included tools, and license.";

export function generateMetadata(): Metadata {
  const hasPublishedComparisons = getPublishedComparisons().length > 0;

  return {
    title: { absolute: pageTitle },
    description: pageDescription,
    alternates: { canonical: absoluteUrl("/compare") },
    robots: {
      index: hasPublishedComparisons,
      follow: true,
    },
    openGraph: {
      type: "website",
      url: absoluteUrl("/compare"),
      siteName: "Honest UI",
      title: pageTitle,
      description: pageDescription,
      images: [
        {
          url: absoluteUrl("/og/og-image.png"),
          width: 1200,
          height: 630,
          alt: "Honest UI",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: pageDescription,
      images: [absoluteUrl("/og/og-image.png")],
    },
  };
}

export default function CompareDirectoryPage() {
  const comparisons = getPublishedComparisons();

  return (
    <main id="compare-main" tabIndex={-1}>
      <Masthead
        lead="How it differs from other React libraries in source ownership, installation, styling, accessibility, included tools, and license."
        title="Compare HonestUI"
      />
      <div className={styles.body}>
        <FeatureSection
          id="published-comparisons"
          lead="Each one says when the other library fits better."
          title="Published guides."
        >
          {comparisons.length > 0 ? (
            <ul className={styles.guides}>
              {comparisons.map((comparison) => (
                <li key={comparison.url}>
                  <IntentLink href={comparison.url}>
                    <span>
                      <span className="sr-only">HonestUI vs </span>
                      {comparison.data.competitor}
                    </span>
                    <span>{comparison.data.summary ?? comparison.data.description}</span>
                  </IntentLink>
                </li>
              ))}
            </ul>
          ) : (
            <div className={styles.surface}>
              <h3>No guides are published yet</h3>
              <p>Drafts stay private until their claims, sources, and recommendations have been reviewed.</p>
              <IntentLink className={landing.inkButton} href="/docs/component-guide">
                Browse components
              </IntentLink>
            </div>
          )}
        </FeatureSection>
      </div>
    </main>
  );
}

export const dynamic = "force-static";
export const revalidate = false;
