import type { ComponentType } from "react";

/* Loaded one at a time, so a preview only ships the block it shows. */

type AnyProps = Record<string, unknown>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Loader = () => Promise<ComponentType<any>>;

const LOADERS: Record<string, Loader> = {
  "navigation-product": () =>
    import("@/registry/default/marketing/blocks/navigation-product").then((m) => m.NavigationProduct),
  "navigation-floating": () =>
    import("@/registry/default/marketing/blocks/navigation-floating").then((m) => m.NavigationFloating),
  "navigation-editorial": () =>
    import("@/registry/default/marketing/blocks/navigation-editorial").then((m) => m.NavigationEditorial),
  "hero-centered-product": () =>
    import("@/registry/default/marketing/blocks/hero-centered-product").then((m) => m.HeroCenteredProduct),
  "hero-split-product": () =>
    import("@/registry/default/marketing/blocks/hero-split-product").then((m) => m.HeroSplitProduct),
  "hero-editorial-statement": () =>
    import("@/registry/default/marketing/blocks/hero-editorial-statement").then((m) => m.HeroEditorialStatement),
  "logos-quiet-row": () =>
    import("@/registry/default/marketing/blocks/logos-quiet-row").then((m) => m.LogosQuietRow),
  "logos-divided-grid": () =>
    import("@/registry/default/marketing/blocks/logos-divided-grid").then((m) => m.LogosDividedGrid),
  "logos-customer-context": () =>
    import("@/registry/default/marketing/blocks/logos-customer-context").then((m) => m.LogosCustomerContext),
  "features-open-columns": () =>
    import("@/registry/default/marketing/blocks/features-open-columns").then((m) => m.FeaturesOpenColumns),
  "features-split-spotlight": () =>
    import("@/registry/default/marketing/blocks/features-split-spotlight").then((m) => m.FeaturesSplitSpotlight),
  "features-asymmetric-grid": () =>
    import("@/registry/default/marketing/blocks/features-asymmetric-grid").then((m) => m.FeaturesAsymmetricGrid),
  "testimonials-signature-quote": () =>
    import("@/registry/default/marketing/blocks/testimonials-signature-quote").then((m) => m.TestimonialsSignatureQuote),
  "testimonials-editorial-grid": () =>
    import("@/registry/default/marketing/blocks/testimonials-editorial-grid").then((m) => m.TestimonialsEditorialGrid),
  "testimonials-customer-stories": () =>
    import("@/registry/default/marketing/blocks/testimonials-customer-stories").then((m) => m.TestimonialsCustomerStories),
  "pricing-three-plans": () =>
    import("@/registry/default/marketing/blocks/pricing-three-plans").then((m) => m.PricingThreePlans),
  "pricing-single-offer": () =>
    import("@/registry/default/marketing/blocks/pricing-single-offer").then((m) => m.PricingSingleOffer),
  "pricing-usage": () =>
    import("@/registry/default/marketing/blocks/pricing-usage").then((m) => m.PricingUsage),
  "faq-centered": () =>
    import("@/registry/default/marketing/blocks/faq-centered").then((m) => m.FaqCentered),
  "faq-split": () =>
    import("@/registry/default/marketing/blocks/faq-split").then((m) => m.FaqSplit),
  "faq-open-grid": () =>
    import("@/registry/default/marketing/blocks/faq-open-grid").then((m) => m.FaqOpenGrid),
  "cta-editorial-statement": () =>
    import("@/registry/default/marketing/blocks/cta-editorial-statement").then((m) => m.CtaEditorialStatement),
  "cta-contained-panel": () =>
    import("@/registry/default/marketing/blocks/cta-contained-panel").then((m) => m.CtaContainedPanel),
  "cta-product-supported": () =>
    import("@/registry/default/marketing/blocks/cta-product-supported").then((m) => m.CtaProductSupported),
  "footer-minimal": () =>
    import("@/registry/default/marketing/blocks/footer-minimal").then((m) => m.FooterMinimal),
  "footer-directory": () =>
    import("@/registry/default/marketing/blocks/footer-directory").then((m) => m.FooterDirectory),
  "footer-studio": () =>
    import("@/registry/default/marketing/blocks/footer-studio").then((m) => m.FooterStudio),
  "contact-split-form": () =>
    import("@/registry/default/marketing/blocks/contact-split-form").then((m) => m.ContactSplitForm),
  "contact-demo-request": () =>
    import("@/registry/default/marketing/blocks/contact-demo-request").then((m) => m.ContactDemoRequest),
  "contact-studio-inquiry": () =>
    import("@/registry/default/marketing/blocks/contact-studio-inquiry").then((m) => m.ContactStudioInquiry),
};

/** What a block sits on, when it makes no sense alone. */
const CONTEXT: Record<string, string> = {
  "navigation-product": "hero-centered-product",
  "navigation-floating": "hero-centered-product",
  "navigation-editorial": "hero-editorial-statement",
};

/** Keep preview links inside the preview. */
const PREVIEW_PROPS: Record<string, AnyProps> = {
  "navigation-product": { homeHref: "#top", sticky: true },
  "navigation-floating": { homeHref: "#top" },
  "navigation-editorial": { homeHref: "#top" },
  "footer-minimal": { homeHref: "#top" },
  "footer-directory": { homeHref: "#top" },
};

export async function loadMarketingBlock(name: string) {
  return LOADERS[name]?.() ?? null;
}

export function getPreviewContext(name: string) {
  return CONTEXT[name];
}

export function getPreviewProps(name: string, state?: string): AnyProps {
  return {
    ...PREVIEW_PROPS[name],
    ...(state && { initialStatus: state }),
  };
}
