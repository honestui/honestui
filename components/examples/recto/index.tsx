"use client";

import { CtaContainedPanel } from "@/registry/default/marketing/blocks/cta-contained-panel";
import { FaqSplit, RECTO_CONTACT } from "@/registry/default/marketing/blocks/faq-split";
import { FeaturesLiveMatrix } from "@/registry/default/marketing/blocks/features-live-matrix";
import { FeaturesOpenColumns } from "@/registry/default/marketing/blocks/features-open-columns";
import { FooterDirectory } from "@/registry/default/marketing/blocks/footer-directory";
import { HeroSceneSwitch } from "@/registry/default/marketing/blocks/hero-scene-switch";
import { LogosQuietRow } from "@/registry/default/marketing/blocks/logos-quiet-row";
import { NavigationFloating } from "@/registry/default/marketing/blocks/navigation-floating";
import { PricingThreePlans, RECTO_PLANS } from "@/registry/default/marketing/blocks/pricing-three-plans";
import { TestimonialsCustomerStories } from "@/registry/default/marketing/blocks/testimonials-customer-stories";
import {
  getMarketingBlock,
  getMarketingDocsHref,
  getMarketingPreviewHref,
  RECTO_SECTIONS,
} from "@/lib/marketing/catalog";

import { SectionViewer } from "./section-viewer";

const START = { label: "Start free", href: "/examples/saas/auth-sign-up-steps" };
const LOGIN = { label: "Log in", href: "/examples/saas/auth-sign-in" };
const CONTACT = { label: "Contact support", href: "/examples/blocks/contact-split-form" };
const DEMO = { label: "Book a demo", href: "/examples/blocks/contact-demo-request" };

const plans = RECTO_PLANS.map((plan) => ({
  ...plan,
  action: { ...plan.action, href: plan.action.href === "#sales" ? DEMO.href : START.href },
}));

const directory = [
  {
    label: "Product",
    links: [
      { label: "Approvals", href: "#approvals" },
      { label: "Documents", href: "#documents" },
      { label: "Integrations", href: "/examples/blocks/integrations-directory" },
    ],
  },
  {
    label: "Customers",
    links: [
      { label: "Teams using Recto", href: "#customers" },
      { label: "Customer stories", href: "#story" },
      { label: "Customer reviews", href: "/examples/blocks/testimonials-quote-wall" },
    ],
  },
  {
    label: "Resources",
    links: [{ label: "Pricing", href: "#pricing" }, { label: "Questions", href: "#questions" }, CONTACT],
  },
  { label: "Get started", links: [LOGIN, START, { label: "Try a sample", href: "#start" }, DEMO] },
];

/**
 * A complete landing page for Recto, a fictional document approval product.
 * Every section is a published block. The section viewer links to each original block.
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
      <NavigationFloating
        id="top"
        homeHref="#top"
        className="-mb-18 md:-mb-[5rem] lg:-mb-[5.375rem]"
        links={[
          { label: "Product", href: "#documents" },
          { label: "Customers", href: "#story" },
          { label: "Pricing", href: "#pricing" },
          { label: "FAQ", href: "#questions" },
        ]}
        logIn={LOGIN}
        action={START}
      />
      <main>
        <HeroSceneSwitch
          id="product"
          className="pt-32 [--mkt-font-serif:var(--hui-font-title)] lg:pt-36"
          title="Ready to"
          description="Write together, track changes and collect approvals on one document."
          actions={[START, { label: "Try a review", href: "#approvals" }]}
        />
        <LogosQuietRow id="customers" />
        <FeaturesOpenColumns id="documents" title="Who approved what?" />
        <FeaturesLiveMatrix id="approvals" title="Set the rules for sign-off." />
        <TestimonialsCustomerStories id="story" title="Inside the review process." />
        <PricingThreePlans id="pricing" plans={plans} />
        <FaqSplit id="questions" contact={{ ...RECTO_CONTACT, link: CONTACT }} />
        <CtaContainedPanel id="start" title="Send your first draft." actions={[START, DEMO]} />
      </main>
      <FooterDirectory
        id="directory"
        homeHref="#top"
        groups={directory}
        utilityLinks={[
          { label: "Built with Honest UI", href: "/docs/marketing" },
          { label: "Back to top", href: "#top" },
        ]}
      />
      <SectionViewer sections={sections} />
    </div>
  );
}
