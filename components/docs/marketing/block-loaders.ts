import type { ComponentType } from "react";

import { previewLinks } from "./preview-links";

/* Loaded one at a time, so a preview only ships the block it shows. */

type AnyProps = Record<string, unknown>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Loader = () => Promise<ComponentType<any>>;

const LOADERS: Record<string, Loader> = {
  "navigation-product": () => import("./product-menu-preview").then((m) => m.ProductMenuPreview),
  "navigation-floating": () =>
    import("@/registry/default/marketing/blocks/navigation-floating").then((m) => m.NavigationFloating),
  "navigation-editorial": () =>
    import("@/registry/default/marketing/blocks/navigation-editorial").then((m) => m.NavigationEditorial),
  "hero-centered-product": () =>
    import("@/registry/default/marketing/blocks/hero-centered-product").then((m) => m.HeroCenteredProduct),
  "hero-split-product": () =>
    import("@/registry/default/marketing/blocks/hero-split-product").then((m) => m.HeroSplitProduct),
  "hero-editorial-statement": () =>
    import("@/registry/default/marketing/blocks/hero-editorial-statement").then(
      (m) => m.HeroEditorialStatement,
    ),
  "logos-quiet-row": () =>
    import("@/registry/default/marketing/blocks/logos-quiet-row").then((m) => m.LogosQuietRow),
  "logos-divided-grid": () =>
    import("@/registry/default/marketing/blocks/logos-divided-grid").then((m) => m.LogosDividedGrid),
  "logos-customer-context": () =>
    import("@/registry/default/marketing/blocks/logos-customer-context").then((m) => m.LogosCustomerContext),
  "features-open-columns": () =>
    import("@/registry/default/marketing/blocks/features-open-columns").then((m) => m.FeaturesOpenColumns),
  "features-split-spotlight": () =>
    import("@/registry/default/marketing/blocks/features-split-spotlight").then(
      (m) => m.FeaturesSplitSpotlight,
    ),
  "features-asymmetric-grid": () =>
    import("@/registry/default/marketing/blocks/features-asymmetric-grid").then(
      (m) => m.FeaturesAsymmetricGrid,
    ),
  "testimonials-signature-quote": () =>
    import("@/registry/default/marketing/blocks/testimonials-signature-quote").then(
      (m) => m.TestimonialsSignatureQuote,
    ),
  "testimonials-editorial-grid": () =>
    import("@/registry/default/marketing/blocks/testimonials-editorial-grid").then(
      (m) => m.TestimonialsEditorialGrid,
    ),
  "testimonials-customer-stories": () =>
    import("@/registry/default/marketing/blocks/testimonials-customer-stories").then(
      (m) => m.TestimonialsCustomerStories,
    ),
  "pricing-three-plans": () =>
    import("./pricing-three-plans-preview").then((m) => m.PricingThreePlansPreview),
  "pricing-single-offer": () =>
    import("@/registry/default/marketing/blocks/pricing-single-offer").then((m) => m.PricingSingleOffer),
  "pricing-usage": () =>
    import("@/registry/default/marketing/blocks/pricing-usage").then((m) => m.PricingUsage),
  "faq-centered": () => import("./faq-centered-preview").then((m) => m.FaqCenteredPreview),
  "faq-split": () => import("./faq-split-preview").then((m) => m.FaqSplitPreview),
  "faq-open-grid": () =>
    import("@/registry/default/marketing/blocks/faq-open-grid").then((m) => m.FaqOpenGrid),
  "cta-editorial-statement": () =>
    import("@/registry/default/marketing/blocks/cta-editorial-statement").then(
      (m) => m.CtaEditorialStatement,
    ),
  "cta-contained-panel": () =>
    import("@/registry/default/marketing/blocks/cta-contained-panel").then((m) => m.CtaContainedPanel),
  "cta-product-supported": () =>
    import("@/registry/default/marketing/blocks/cta-product-supported").then((m) => m.CtaProductSupported),
  "footer-minimal": () =>
    import("@/registry/default/marketing/blocks/footer-minimal").then((m) => m.FooterMinimal),
  "footer-directory": () => import("./footer-directory-preview").then((m) => m.FooterDirectoryPreview),
  "footer-studio": () =>
    import("@/registry/default/marketing/blocks/footer-studio").then((m) => m.FooterStudio),
  "contact-split-form": () => import("./contact-split-form-preview").then((m) => m.ContactSplitFormPreview),
  "contact-demo-request": () =>
    import("@/registry/default/marketing/blocks/contact-demo-request").then((m) => m.ContactDemoRequest),
  "contact-studio-inquiry": () =>
    import("./contact-studio-inquiry-preview").then((m) => m.ContactStudioInquiryPreview),
  "hero-weight-field": () =>
    import("@/registry/default/marketing/blocks/hero-weight-field").then((m) => m.HeroWeightField),
  "hero-dither-reveal": () =>
    import("@/registry/default/marketing/blocks/hero-dither-reveal").then((m) => m.HeroDitherReveal),
  "hero-scene-switch": () =>
    import("@/registry/default/marketing/blocks/hero-scene-switch").then((m) => m.HeroSceneSwitch),
  "hero-install-command": () =>
    import("@/registry/default/marketing/blocks/hero-install-command").then((m) => m.HeroInstallCommand),
  "features-sticky-steps": () =>
    import("@/registry/default/marketing/blocks/features-sticky-steps").then((m) => m.FeaturesStickySteps),
  "features-autoplay-tabs": () =>
    import("@/registry/default/marketing/blocks/features-autoplay-tabs").then((m) => m.FeaturesAutoplayTabs),
  "features-before-after": () =>
    import("@/registry/default/marketing/blocks/features-before-after").then((m) => m.FeaturesBeforeAfter),
  "features-hover-index": () =>
    import("@/registry/default/marketing/blocks/features-hover-index").then((m) => m.FeaturesHoverIndex),
  "features-live-matrix": () =>
    import("@/registry/default/marketing/blocks/features-live-matrix").then((m) => m.FeaturesLiveMatrix),
  "stats-counting-figures": () =>
    import("@/registry/default/marketing/blocks/stats-counting-figures").then((m) => m.StatsCountingFigures),
  "stats-range-chart": () =>
    import("@/registry/default/marketing/blocks/stats-range-chart").then((m) => m.StatsRangeChart),
  "logos-marquee": () =>
    import("@/registry/default/marketing/blocks/logos-marquee").then((m) => m.LogosMarquee),
  "integrations-hub": () =>
    import("@/registry/default/marketing/blocks/integrations-hub").then((m) => m.IntegrationsHub),
  "integrations-directory": () =>
    import("@/registry/default/marketing/blocks/integrations-directory").then((m) => m.IntegrationsDirectory),
  "process-timeline-scrub": () =>
    import("@/registry/default/marketing/blocks/process-timeline-scrub").then((m) => m.ProcessTimelineScrub),
  "testimonials-quote-wall": () =>
    import("@/registry/default/marketing/blocks/testimonials-quote-wall").then(
      (m) => m.TestimonialsQuoteWall,
    ),
  "testimonials-card-stack": () =>
    import("@/registry/default/marketing/blocks/testimonials-card-stack").then(
      (m) => m.TestimonialsCardStack,
    ),
  "testimonials-scroll-highlight": () =>
    import("@/registry/default/marketing/blocks/testimonials-scroll-highlight").then(
      (m) => m.TestimonialsScrollHighlight,
    ),
  "pricing-comparison-table": () =>
    import("./pricing-comparison-table-preview").then((m) => m.PricingComparisonTablePreview),
  "pricing-guilloche-pass": () =>
    import("@/registry/default/marketing/blocks/pricing-guilloche-pass").then((m) => m.PricingGuillochePass),
  "cta-dither-band": () =>
    import("@/registry/default/marketing/blocks/cta-dither-band").then((m) => m.CtaDitherBand),
  "cta-oversized-link": () =>
    import("@/registry/default/marketing/blocks/cta-oversized-link").then((m) => m.CtaOversizedLink),
  "cta-globe": () => import("@/registry/default/marketing/blocks/cta-globe").then((m) => m.CtaGlobe),
  "showcase-drag-gallery": () =>
    import("@/registry/default/marketing/blocks/showcase-drag-gallery").then((m) => m.ShowcaseDragGallery),
  "showcase-expanding-panels": () =>
    import("@/registry/default/marketing/blocks/showcase-expanding-panels").then(
      (m) => m.ShowcaseExpandingPanels,
    ),
};

/** What a block sits on, when it makes no sense alone. */
interface ContextSection {
  name: string;
  id?: string;
  className?: string;
}

const CONTEXT: Record<string, ContextSection[]> = {
  "navigation-product": [{ name: "hero-centered-product" }],
  "navigation-floating": [
    {
      name: "hero-scene-switch",
      id: "product",
      className: "-mt-[4.5rem] pt-32 md:-mt-20 lg:-mt-[5.375rem] lg:pt-36",
    },
    { name: "logos-quiet-row", id: "customers", className: "scroll-mt-20" },
    { name: "pricing-three-plans", id: "pricing", className: "scroll-mt-20" },
  ],
  "navigation-editorial": [{ name: "hero-editorial-statement" }],
};

export async function loadMarketingBlock(name: string) {
  return LOADERS[name]?.() ?? null;
}

export function getPreviewContext(name: string) {
  return CONTEXT[name] ?? [];
}

export function getPreviewProps(name: string, state?: string): AnyProps {
  return {
    ...previewLinks[name],
    ...(state && { initialStatus: state }),
  };
}
