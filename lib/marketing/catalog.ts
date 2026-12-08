/**
 * The Honest UI Marketing catalog. Data only: the registry, the preview route,
 * the gallery, and the complete example all read their block list from here.
 */

export interface MarketingCategory {
  slug: string;
  name: string;
  /** One line for the gallery. */
  summary: string;
}

export interface MarketingBlock {
  /** Registry name, and the file it installs. */
  name: string;
  /** The export to import. */
  component: string;
  title: string;
  category: string;
  description: string;
  /** A fixed preview height, for blocks that need a page to sit on. */
  previewHeight?: { desktop: number; mobile: number };
  /** States with their own preview. The plain preview is always available. */
  states?: string[];
}

export const MARKETING_CATEGORIES: MarketingCategory[] = [
  { slug: "navigation", name: "Navigation", summary: "Headers with a designed mobile menu" },
  { slug: "heroes", name: "Heroes", summary: "The first screen, three ways" },
  { slug: "logos", name: "Logos", summary: "Customers at equal visual weight" },
  { slug: "features", name: "Features", summary: "What the product does, shown" },
  { slug: "stats", name: "Stats", summary: "Figures with their sources" },
  { slug: "integrations", name: "Integrations", summary: "What the product connects to" },
  { slug: "process", name: "Process", summary: "How the work goes, in order" },
  { slug: "showcase", name: "Showcase", summary: "Work to look through" },
  { slug: "testimonials", name: "Testimonials", summary: "Quotes worth reading slowly" },
  { slug: "pricing", name: "Pricing", summary: "Prices with the arithmetic in view" },
  { slug: "faqs", name: "FAQs", summary: "Questions with generous targets" },
  { slug: "ctas", name: "Calls to action", summary: "One clear next step" },
  { slug: "footers", name: "Footers", summary: "A finish that fits the brand" },
  { slug: "contact", name: "Contact", summary: "Forms with every state designed" },
];

export const MARKETING_BLOCKS: MarketingBlock[] = [
  {
    name: "navigation-product",
    component: "NavigationProduct",
    title: "Product navigation",
    category: "navigation",
    description: "A software header with one grouped menu, a few links, and one action.",
    previewHeight: { desktop: 760, mobile: 720 },
  },
  {
    name: "navigation-floating",
    component: "NavigationFloating",
    title: "Floating navigation",
    category: "navigation",
    description: "A compact bar set in from the edges that lifts slightly on scroll.",
    previewHeight: { desktop: 760, mobile: 720 },
  },
  {
    name: "navigation-editorial",
    component: "NavigationEditorial",
    title: "Editorial navigation",
    category: "navigation",
    description: "A prominent wordmark, very few links, and a full-screen menu set large.",
    previewHeight: { desktop: 760, mobile: 720 },
  },
  {
    name: "hero-centered-product",
    component: "HeroCenteredProduct",
    title: "Centered hero with wide product preview",
    category: "heroes",
    description: "A short message on the center line above a product shown much wider.",
  },
  {
    name: "hero-split-product",
    component: "HeroSplitProduct",
    title: "Split hero with product preview",
    category: "heroes",
    description: "Five columns of message and seven of product, aligned on one line.",
  },
  {
    name: "hero-editorial-statement",
    component: "HeroEditorialStatement",
    title: "Editorial statement hero",
    category: "heroes",
    description: "A large headline, an offset paragraph, and one wide image.",
  },
  {
    name: "logos-quiet-row",
    component: "LogosQuietRow",
    title: "Quiet logo row",
    category: "logos",
    description: "A short label and one row of logos at equal visual weight.",
  },
  {
    name: "logos-divided-grid",
    component: "LogosDividedGrid",
    title: "Divided customer grid",
    category: "logos",
    description: "Two rows of logos in one ruled frame.",
  },
  {
    name: "logos-customer-context",
    component: "LogosCustomerContext",
    title: "Logos with customer context",
    category: "logos",
    description: "Each logo with a few words on what that customer uses the product for.",
  },
  {
    name: "features-open-columns",
    component: "FeaturesOpenColumns",
    title: "Open benefit columns",
    category: "features",
    description: "Three benefits between fine rules.",
  },
  {
    name: "features-split-spotlight",
    component: "FeaturesSplitSpotlight",
    title: "Split feature spotlight",
    category: "features",
    description: "One feature at a readable size beside up to three details.",
  },
  {
    name: "features-asymmetric-grid",
    component: "FeaturesAsymmetricGrid",
    title: "Asymmetric feature grid",
    category: "features",
    description: "One dominant panel with two or three that support it.",
  },
  {
    name: "testimonials-signature-quote",
    component: "TestimonialsSignatureQuote",
    title: "Signature quote",
    category: "testimonials",
    description: "One quote in large type beside an image from the customer's world.",
  },
  {
    name: "testimonials-editorial-grid",
    component: "TestimonialsEditorialGrid",
    title: "Editorial quote grid",
    category: "testimonials",
    description: "Three quotes of natural length on one shared grid.",
  },
  {
    name: "testimonials-customer-stories",
    component: "TestimonialsCustomerStories",
    title: "Customer story with results",
    category: "testimonials",
    description: "Logos act as tabs that choose the quote, the person, and the outcome.",
  },
  {
    name: "pricing-three-plans",
    component: "PricingThreePlans",
    title: "Three plans with annual billing",
    category: "pricing",
    description: "Comparable plans with aligned prices and the billing basis stated.",
  },
  {
    name: "pricing-single-offer",
    component: "PricingSingleOffer",
    title: "Single offer",
    category: "pricing",
    description: "One price and action beside everything it includes.",
  },
  {
    name: "pricing-usage",
    component: "PricingUsage",
    title: "Usage-based pricing",
    category: "pricing",
    description: "A slider and a field that update an estimate and its breakdown.",
  },
  {
    name: "faq-centered",
    component: "FaqCentered",
    title: "Centered questions",
    category: "faqs",
    description: "A narrow accordion under a short heading.",
  },
  {
    name: "faq-split",
    component: "FaqSplit",
    title: "Split questions with contact",
    category: "faqs",
    description: "A heading and someone to ask on the left, questions on the right.",
  },
  {
    name: "faq-open-grid",
    component: "FaqOpenGrid",
    title: "Open question grid",
    category: "faqs",
    description: "Questions and answers in two columns, all visible.",
  },
  {
    name: "cta-editorial-statement",
    component: "CtaEditorialStatement",
    title: "Editorial closing statement",
    category: "ctas",
    description: "A large closing line with one action.",
  },
  {
    name: "cta-contained-panel",
    component: "CtaContainedPanel",
    title: "Contained action panel",
    category: "ctas",
    description: "A contrasting panel with the line on one side and actions on the other.",
  },
  {
    name: "cta-product-supported",
    component: "CtaProductSupported",
    title: "Closing message with product crop",
    category: "ctas",
    description: "A closing message beside the part of the product it asks you to use.",
  },
  {
    name: "footer-minimal",
    component: "FooterMinimal",
    title: "Minimal footer",
    category: "footers",
    description: "A wordmark, a few links, and a legal line in two calm rows.",
  },
  {
    name: "footer-directory",
    component: "FooterDirectory",
    title: "Product directory footer",
    category: "footers",
    description: "A brand column and four link groups on a twelve-column grid.",
  },
  {
    name: "footer-studio",
    component: "FooterStudio",
    title: "Studio footer",
    category: "footers",
    description: "A large invitation, an email link, and an oversized wordmark.",
  },
  {
    name: "contact-split-form",
    component: "ContactSplitForm",
    title: "Split contact form",
    category: "contact",
    description: "An introduction and contact details beside a complete form.",
    states: ["success", "error"],
  },
  {
    name: "contact-demo-request",
    component: "ContactDemoRequest",
    title: "Demo request",
    category: "contact",
    description: "A short form beside an account of what happens after it.",
    states: ["success", "error"],
  },
  {
    name: "contact-studio-inquiry",
    component: "ContactStudioInquiry",
    title: "Studio inquiry",
    category: "contact",
    description: "A project brief asked for in the order people think about one.",
    states: ["success", "error"],
  },
  {
    name: "hero-weight-field",
    component: "HeroWeightField",
    title: "Responsive weight headline",
    category: "heroes",
    description: "A large headline whose letters gain weight near the pointer.",
  },
  {
    name: "hero-dither-reveal",
    component: "HeroDitherReveal",
    title: "Dithered image hero",
    category: "heroes",
    description: "A full-bleed image in two tones, with the photograph under a lens that follows the pointer.",
  },
  {
    name: "hero-scene-switch",
    component: "HeroSceneSwitch",
    title: "Hero with switchable views",
    category: "heroes",
    description: "A headline whose last word changes with the product view below it.",
  },
  {
    name: "hero-install-command",
    component: "HeroInstallCommand",
    title: "Developer hero with install command",
    category: "heroes",
    description: "A copyable install command for each package manager beside a live terminal.",
  },
  {
    name: "features-sticky-steps",
    component: "FeaturesStickySteps",
    title: "Sticky product steps",
    category: "features",
    description: "Steps that scroll past a pinned product frame, which follows the step being read.",
  },
  {
    name: "features-autoplay-tabs",
    component: "FeaturesAutoplayTabs",
    title: "Autoplay feature tabs",
    category: "features",
    description: "Large tabs that advance on a timer, with the time left drawn as a line.",
  },
  {
    name: "features-before-after",
    component: "FeaturesBeforeAfter",
    title: "Before and after slider",
    category: "features",
    description: "A draggable divider between the old way and the product.",
  },
  {
    name: "features-hover-index",
    component: "FeaturesHoverIndex",
    title: "Service index with preview",
    category: "features",
    description: "An index of services set large, with a picture that follows the row in view.",
  },
  {
    name: "features-live-matrix",
    component: "FeaturesLiveMatrix",
    title: "Rules with a live document",
    category: "features",
    description: "Four rules beside the document they govern, which answers as you change them.",
  },
  {
    name: "stats-counting-figures",
    component: "StatsCountingFigures",
    title: "Figure staircase",
    category: "stats",
    description: "Large figures set as a staircase, each counting up once with its source.",
  },
  {
    name: "stats-range-chart",
    component: "StatsRangeChart",
    title: "Metric with range chart",
    category: "stats",
    description: "One figure and its chart, with a range switch that updates both.",
  },
  {
    name: "logos-marquee",
    component: "LogosMarquee",
    title: "Logo marquee",
    category: "logos",
    description: "Two rows of logos moving in opposite directions, still on hover and with reduced motion.",
  },
  {
    name: "integrations-hub",
    component: "IntegrationsHub",
    title: "Integration hub",
    category: "integrations",
    description: "Tools connected to the product by lines, with what each one syncs.",
  },
  {
    name: "integrations-directory",
    component: "IntegrationsDirectory",
    title: "Searchable integration directory",
    category: "integrations",
    description: "A shelf of integrations beside a panel for the one you pick, with search and filters.",
  },
  {
    name: "process-timeline-scrub",
    component: "ProcessTimelineScrub",
    title: "Scrubbable timeline",
    category: "process",
    description: "A timeline with a handle you drag through the stages of the work.",
  },
  {
    name: "testimonials-quote-wall",
    component: "TestimonialsQuoteWall",
    title: "Scrolling quote wall",
    category: "testimonials",
    description: "Columns of quotes drifting in opposite directions, paused on hover and focus.",
  },
  {
    name: "testimonials-card-stack",
    component: "TestimonialsCardStack",
    title: "Quote card stack",
    category: "testimonials",
    description: "Quotes on a stack of cards you can swipe or step through.",
  },
  {
    name: "testimonials-scroll-highlight",
    component: "TestimonialsScrollHighlight",
    title: "Quote that reads on scroll",
    category: "testimonials",
    description: "One long quote whose words darken as it scrolls into view.",
  },
  {
    name: "pricing-comparison-table",
    component: "PricingComparisonTable",
    title: "Plan comparison table",
    category: "pricing",
    description: "Plans with a header that stays in view and feature groups that fold.",
  },
  {
    name: "pricing-guilloche-pass",
    component: "PricingGuillochePass",
    title: "Membership pass",
    category: "pricing",
    description: "A single membership shown as an engraved pass beside what it includes.",
  },
  {
    name: "cta-dither-band",
    component: "CtaDitherBand",
    title: "Closing band with dither wave",
    category: "ctas",
    description: "A full-width band of moving dither with an email field on a flat bar.",
  },
  {
    name: "cta-oversized-link",
    component: "CtaOversizedLink",
    title: "Oversized link",
    category: "ctas",
    description: "The closing line is the link, and it answers the pointer.",
  },
  {
    name: "cta-globe",
    component: "CtaGlobe",
    title: "Closing with globe",
    category: "ctas",
    description: "A dotted globe you can turn, marked with the places you work.",
  },
  {
    name: "showcase-drag-gallery",
    component: "ShowcaseDragGallery",
    title: "Draggable project rail",
    category: "showcase",
    description: "A rail of projects you drag, scroll, or step through with a counter.",
  },
  {
    name: "showcase-expanding-panels",
    component: "ShowcaseExpandingPanels",
    title: "Expanding project panels",
    category: "showcase",
    description: "Narrow panels that open to show a project on hover, focus, or tap.",
  },
];

/** The shared pieces blocks install. Each one lists the files it owns. */
export const MARKETING_SHARED_ITEMS: Record<
  string,
  { title: string; description: string; directory: "foundation" | "scenes"; files?: string[] }
> = {
  "marketing-form": {
    title: "Marketing form",
    description: "A form with labels, validation, and submitting, success, and error states.",
    directory: "foundation",
    files: ["marketing-form.tsx"],
  },
  "marketing-menu": {
    title: "Marketing mobile menu",
    description: "A full-screen menu with a close button where the menu button was.",
    directory: "foundation",
    files: ["mobile-menu.tsx"],
  },
  "marketing-questions": {
    title: "Marketing question list",
    description: "An accordion of questions, with a set of example questions.",
    directory: "foundation",
    files: ["question-list.tsx", "example-questions.tsx"],
  },
  "marketing-billing-toggle": {
    title: "Marketing billing toggle",
    description: "A monthly and yearly switch built from native radios.",
    directory: "foundation",
    files: ["billing-toggle.tsx"],
  },
  "marketing-example-brands": {
    title: "Marketing example brands",
    description: "Fictional logos and people used by the default content.",
    directory: "foundation",
    files: ["example-brands.tsx"],
  },
  // Everything in foundation/ that no item above owns.
  "marketing-foundation": {
    title: "Marketing foundation",
    description: "Tokens, containers, headings, actions, frames, logos, and attributions.",
    directory: "foundation",
  },
  "marketing-scenes": {
    title: "Marketing product scenes",
    description: "Example interface previews that share one story and one set of rules.",
    directory: "scenes",
  },
};

/** The complete example, in page order. Ids are the anchors on the page. */
export const RECTO_SECTIONS = [
  { name: "navigation-product", id: "top" },
  { name: "hero-centered-product", id: "product" },
  { name: "logos-quiet-row", id: "customers" },
  { name: "features-split-spotlight", id: "approvals" },
  { name: "features-asymmetric-grid", id: "documents" },
  { name: "testimonials-signature-quote", id: "story" },
  { name: "pricing-three-plans", id: "pricing" },
  { name: "faq-split", id: "questions" },
  { name: "cta-product-supported", id: "start" },
  { name: "footer-directory", id: "directory" },
] as const;

export function getMarketingBlock(name: string) {
  return MARKETING_BLOCKS.find((block) => block.name === name);
}

export function getMarketingBlocks(category: string) {
  return MARKETING_BLOCKS.filter((block) => block.category === category);
}

/** The docs page for a block, at its own heading. */
export function getMarketingDocsHref(block: MarketingBlock) {
  const anchor = block.title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");

  return `/docs/marketing/${block.category}#${anchor}`;
}

export function getMarketingPreviewHref(name: string, state?: string) {
  return `/examples/blocks/${state ? `${name}--${state}` : name}`;
}
