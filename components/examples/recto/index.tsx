import { CtaProductSupported } from "@/registry/default/marketing/blocks/cta-product-supported";
import { FaqSplit } from "@/registry/default/marketing/blocks/faq-split";
import { FeaturesAsymmetricGrid } from "@/registry/default/marketing/blocks/features-asymmetric-grid";
import { FeaturesSplitSpotlight } from "@/registry/default/marketing/blocks/features-split-spotlight";
import { FooterDirectory } from "@/registry/default/marketing/blocks/footer-directory";
import { HeroCenteredProduct } from "@/registry/default/marketing/blocks/hero-centered-product";
import { LogosQuietRow } from "@/registry/default/marketing/blocks/logos-quiet-row";
import { NavigationProduct } from "@/registry/default/marketing/blocks/navigation-product";
import { PricingThreePlans } from "@/registry/default/marketing/blocks/pricing-three-plans";
import { TestimonialsSignatureQuote } from "@/registry/default/marketing/blocks/testimonials-signature-quote";
import {
  getMarketingBlock,
  getMarketingDocsHref,
  getMarketingPreviewHref,
  RECTO_SECTIONS,
} from "@/lib/marketing/catalog";

import { SectionViewer } from "./section-viewer";

const START = { label: "Start free", href: "#pricing" };

/**
 * A complete landing page for Recto, a fictional document approval product.
 * Every section is a published block. Only links and anchors are set here.
 */
export function RectoLandingPage() {
  const sections = RECTO_SECTIONS.map(({ name, id }) => {
    const block = getMarketingBlock(name)!;
    return {
      id,
      name,
      title: block.title,
      docsHref: getMarketingDocsHref(block),
      previewHref: getMarketingPreviewHref(name),
    };
  });

  return (
    <div className="min-h-svh bg-(--mkt-paper)">
      <a
        href="#product"
        className="sr-only z-50 rounded-md bg-(--mkt-frame) px-4 py-3 text-sm font-medium text-(--mkt-ink) focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <NavigationProduct
        id="top"
        sticky
        homeHref="#top"
        menu={{
          label: "Product",
          groups: [
            {
              label: "Write and review",
              links: [
                { label: "Documents", href: "#documents", description: "Draft, comment and track changes" },
                { label: "Schedules", href: "#documents", description: "Plan who reads when" },
              ],
            },
            {
              label: "Decide and publish",
              links: [
                { label: "Approvals", href: "#approvals", description: "Ask, answer and lock a version" },
                { label: "Audit record", href: "#approvals", description: "Who approved what, and when" },
              ],
            },
          ],
          note: {
            text: "Reviewers are free on every plan.",
            link: { label: "See pricing", href: "#pricing" },
          },
        }}
        links={[
          { label: "Customers", href: "#customers" },
          { label: "Pricing", href: "#pricing" },
          { label: "Questions", href: "#questions" },
        ]}
        logIn={{ label: "Log in", href: "#top" }}
        action={START}
      />
      <main>
        <HeroCenteredProduct
          id="product"
          actions={[START, { label: "See how it works", href: "#approvals" }]}
        />
        <LogosQuietRow id="customers" />
        <FeaturesSplitSpotlight id="approvals" link={{ label: "How it fits together", href: "#documents" }} />
        <FeaturesAsymmetricGrid id="documents" />
        <TestimonialsSignatureQuote id="story" />
        <PricingThreePlans id="pricing" />
        <FaqSplit id="questions" />
        <CtaProductSupported
          id="start"
          actions={[START, { label: "Read the questions", href: "#questions" }]}
        />
      </main>
      <FooterDirectory id="directory" homeHref="#top" />
      <SectionViewer sections={sections} />
    </div>
  );
}
