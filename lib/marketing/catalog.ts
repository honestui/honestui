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
  { slug: "navigation", name: "Navigation", summary: "Product and studio headers with mobile menus" },
  { slug: "heroes", name: "Heroes", summary: "Interactive product demos, art direction and typography" },
  { slug: "logos", name: "Logos", summary: "Customer logos, filters and approval records" },
  { slug: "features", name: "Features", summary: "Product tours and interactive examples" },
  { slug: "stats", name: "Stats", summary: "Metrics, comparisons and source notes" },
  { slug: "integrations", name: "Integrations", summary: "What the product connects to" },
  { slug: "process", name: "Process", summary: "Deliverables and dates by project phase" },
  { slug: "showcase", name: "Showcase", summary: "Photography and project archives" },
  { slug: "testimonials", name: "Testimonials", summary: "Customer quotes, stories and results" },
  { slug: "pricing", name: "Pricing", summary: "Plans, estimates and fixed-price offers" },
  { slug: "faqs", name: "FAQs", summary: "Answers by topic, search and interactive examples" },
  { slug: "ctas", name: "Calls to action", summary: "One clear next step" },
  { slug: "footers", name: "Footers", summary: "Site links, availability and service status" },
  { slug: "contact", name: "Contact", summary: "Inquiries, bookings and contact forms" },
];

export const MARKETING_BLOCKS: MarketingBlock[] = [
  {
    name: "navigation-product",
    component: "NavigationProduct",
    title: "Product navigation",
    category: "navigation",
    description: "Browse grouped links with a live preview of each feature.",
    previewHeight: { desktop: 760, mobile: 720 },
  },
  {
    name: "navigation-floating",
    component: "NavigationFloating",
    title: "Floating navigation",
    category: "navigation",
    description: "A floating header that follows the section you’re reading.",
    previewHeight: { desktop: 760, mobile: 720 },
  },
  {
    name: "navigation-editorial",
    component: "NavigationEditorial",
    title: "Editorial navigation",
    category: "navigation",
    description: "A studio wordmark, local clock and full-screen project menu.",
    previewHeight: { desktop: 760, mobile: 720 },
  },
  {
    name: "hero-centered-product",
    component: "HeroCenteredProduct",
    title: "Centered hero with wide product preview",
    category: "heroes",
    description: "Review edits and approve a document inside the hero.",
  },
  {
    name: "hero-split-product",
    component: "HeroSplitProduct",
    title: "Split hero with product preview",
    category: "heroes",
    description: "Try a two-step sign-off beside a short product pitch.",
  },
  {
    name: "hero-editorial-statement",
    component: "HeroEditorialStatement",
    title: "Editorial statement hero",
    category: "heroes",
    description: "Full-bleed architecture photography with a wayfinding overlay.",
  },
  {
    name: "logos-quiet-row",
    component: "LogosQuietRow",
    title: "Quiet logo row",
    category: "logos",
    description: "A row of customer marks with rotating approval updates.",
  },
  {
    name: "logos-divided-grid",
    component: "LogosDividedGrid",
    title: "Divided customer grid",
    category: "logos",
    description: "Filter a grid of customer logos by industry.",
  },
  {
    name: "logos-customer-context",
    component: "LogosCustomerContext",
    title: "Logos with customer context",
    category: "logos",
    description: "Choose a customer to see what they signed and who approved it.",
  },
  {
    name: "features-open-columns",
    component: "FeaturesOpenColumns",
    title: "Open benefit columns",
    category: "features",
    description: "Three short, replayable demos of a document review.",
  },
  {
    name: "features-split-spotlight",
    component: "FeaturesSplitSpotlight",
    title: "Split feature spotlight",
    category: "features",
    description: "Explore an approval record one detail at a time.",
  },
  {
    name: "features-asymmetric-grid",
    component: "FeaturesAsymmetricGrid",
    title: "Asymmetric feature grid",
    category: "features",
    description: "Search the library, schedule reminders and compare monthly totals.",
  },
  {
    name: "testimonials-signature-quote",
    component: "TestimonialsSignatureQuote",
    title: "Signature quote",
    category: "testimonials",
    description: "A portrait and a quote linked to the people who signed off.",
  },
  {
    name: "testimonials-editorial-grid",
    component: "TestimonialsEditorialGrid",
    title: "Editorial quote grid",
    category: "testimonials",
    description: "Compare three customer quotes and open the record behind each.",
  },
  {
    name: "testimonials-customer-stories",
    component: "TestimonialsCustomerStories",
    title: "Customer story with results",
    category: "testimonials",
    description: "Photo essays with a customer quote and a measurable outcome.",
  },
  {
    name: "pricing-three-plans",
    component: "PricingThreePlans",
    title: "Three plans with annual billing",
    category: "pricing",
    description: "Compare monthly and annual totals for any team size.",
  },
  {
    name: "pricing-single-offer",
    component: "PricingSingleOffer",
    title: "Single offer",
    category: "pricing",
    description: "Pick an available week to see the dates and daily deliverables.",
  },
  {
    name: "pricing-usage",
    component: "PricingUsage",
    title: "Usage-based pricing",
    category: "pricing",
    description: "Estimate the bill across volume tiers and copy the breakdown.",
  },
  {
    name: "faq-centered",
    component: "FaqCentered",
    title: "Centered questions",
    category: "faqs",
    description: "Filter questions by topic and expand a whole group at once.",
  },
  {
    name: "faq-split",
    component: "FaqSplit",
    title: "Split questions with contact",
    category: "faqs",
    description: "Search answers and contact the team that handles each topic.",
  },
  {
    name: "faq-open-grid",
    component: "FaqOpenGrid",
    title: "Open question grid",
    category: "faqs",
    description: "Four answers with working examples, including a prorated bill.",
  },
  {
    name: "cta-editorial-statement",
    component: "CtaEditorialStatement",
    title: "Editorial closing statement",
    category: "ctas",
    description: "Switch from feedback to approval and watch the signatures appear.",
  },
  {
    name: "cta-contained-panel",
    component: "CtaContainedPanel",
    title: "Contained action panel",
    category: "ctas",
    description: "Drop in a document to preview who signs next.",
  },
  {
    name: "cta-product-supported",
    component: "CtaProductSupported",
    title: "Closing message with product crop",
    category: "ctas",
    description: "Build a review schedule and see when each person gets a request.",
  },
  {
    name: "footer-minimal",
    component: "FooterMinimal",
    title: "Minimal footer",
    category: "footers",
    description: "Inspect 90 days of service history and open incident details.",
  },
  {
    name: "footer-directory",
    component: "FooterDirectory",
    title: "Product directory footer",
    category: "footers",
    description: "A product sitemap that switches languages in place.",
  },
  {
    name: "footer-studio",
    component: "FooterStudio",
    title: "Studio footer",
    category: "footers",
    description: "A live studio clock, opening hours and a wordmark that fits the page.",
  },
  {
    name: "contact-split-form",
    component: "ContactSplitForm",
    title: "Split contact form",
    category: "contact",
    description: "Choose a topic or recipient to address your message.",
    states: ["success", "error"],
  },
  {
    name: "contact-demo-request",
    component: "ContactDemoRequest",
    title: "Demo request",
    category: "contact",
    description: "Pick a time in your zone and download a calendar invitation.",
    states: ["success", "error"],
  },
  {
    name: "contact-studio-inquiry",
    component: "ContactStudioInquiry",
    title: "Studio inquiry",
    category: "contact",
    description: "A project brief that turns into a postcard as you type.",
    states: ["success", "error"],
  },
  {
    name: "hero-weight-field",
    component: "HeroWeightField",
    title: "Responsive weight headline",
    category: "heroes",
    description: "A typographic poster with letters that respond to your pointer.",
  },
  {
    name: "hero-dither-reveal",
    component: "HeroDitherReveal",
    title: "Dithered image hero",
    category: "heroes",
    description: "Move a lens over a two-tone print to reveal the photograph.",
  },
  {
    name: "hero-scene-switch",
    component: "HeroSceneSwitch",
    title: "Hero with switchable views",
    category: "heroes",
    description: "Take a document from draft to sign-off against an ink landscape.",
  },
  {
    name: "hero-install-command",
    component: "HeroInstallCommand",
    title: "Developer hero with install command",
    category: "heroes",
    description: "Copy a package command and inspect a sample API exchange.",
  },
  {
    name: "features-sticky-steps",
    component: "FeaturesStickySteps",
    title: "Sticky product steps",
    category: "features",
    description: "A pinned product demo that follows each step as you scroll.",
    previewHeight: { desktop: 820, mobile: 780 },
  },
  {
    name: "features-autoplay-tabs",
    component: "FeaturesAutoplayTabs",
    title: "Autoplay feature tabs",
    category: "features",
    description: "A guided product tour with timed tabs and playback controls.",
  },
  {
    name: "features-before-after",
    component: "FeaturesBeforeAfter",
    title: "Before and after slider",
    category: "features",
    description: "Drag to compare an email thread with a shared review.",
  },
  {
    name: "features-hover-index",
    component: "FeaturesHoverIndex",
    title: "Service index with preview",
    category: "features",
    description: "Explore a studio’s services through a linked project archive.",
  },
  {
    name: "features-live-matrix",
    component: "FeaturesLiveMatrix",
    title: "Rules with a live document",
    category: "features",
    description: "Change the approval rules, collect decisions and export a PDF.",
  },
  {
    name: "stats-counting-figures",
    component: "StatsCountingFigures",
    title: "Counting figures",
    category: "stats",
    description: "Four animated figures with a before-and-after comparison.",
  },
  {
    name: "stats-range-chart",
    component: "StatsRangeChart",
    title: "Metric with range chart",
    category: "stats",
    description: "Explore a metric over three periods or read the data as a table.",
  },
  {
    name: "logos-marquee",
    component: "LogosMarquee",
    title: "Logo marquee",
    category: "logos",
    description: "Two rows of customer logos with a shared pause control.",
  },
  {
    name: "integrations-hub",
    component: "IntegrationsHub",
    title: "Integration hub",
    category: "integrations",
    description: "Step through eight connections around a central product mark.",
  },
  {
    name: "integrations-directory",
    component: "IntegrationsDirectory",
    title: "Searchable integration directory",
    category: "integrations",
    description: "Find a tool, preview the data flow and try its setup steps.",
  },
  {
    name: "process-timeline-scrub",
    component: "ProcessTimelineScrub",
    title: "Scrubbable timeline",
    category: "process",
    description: "Scrub a project timeline to see what ships each week.",
  },
  {
    name: "testimonials-quote-wall",
    component: "TestimonialsQuoteWall",
    title: "Scrolling quote wall",
    category: "testimonials",
    description: "Pause moving columns or read all 12 quotes at your own pace.",
  },
  {
    name: "testimonials-card-stack",
    component: "TestimonialsCardStack",
    title: "Quote card stack",
    category: "testimonials",
    description: "Flip through a deck of quotes or jump to a particular customer.",
  },
  {
    name: "testimonials-scroll-highlight",
    component: "TestimonialsScrollHighlight",
    title: "Quote that reads on scroll",
    category: "testimonials",
    description: "A quote that highlights as you scroll beside a project photo.",
    previewHeight: { desktop: 520, mobile: 680 },
  },
  {
    name: "pricing-comparison-table",
    component: "PricingComparisonTable",
    title: "Plan comparison table",
    category: "pricing",
    description: "Search features, hide shared benefits and compare plans on mobile.",
    previewHeight: { desktop: 820, mobile: 780 },
  },
  {
    name: "pricing-guilloche-pass",
    component: "PricingGuillochePass",
    title: "Membership pass",
    category: "pricing",
    description: "Personalize an engraved pass and preview four journal issues.",
  },
  {
    name: "cta-dither-band",
    component: "CtaDitherBand",
    title: "Closing band with dither wave",
    category: "ctas",
    description: "An email signup with a live workspace preview and animated wave.",
  },
  {
    name: "cta-oversized-link",
    component: "CtaOversizedLink",
    title: "Oversized link",
    category: "ctas",
    description: "Check studio availability and pick the start month for a project.",
  },
  {
    name: "cta-globe",
    component: "CtaGlobe",
    title: "Closing with globe",
    category: "ctas",
    description: "Turn the globe and compare working hours across time zones.",
  },
  {
    name: "showcase-drag-gallery",
    component: "ShowcaseDragGallery",
    title: "Draggable project rail",
    category: "showcase",
    description: "Browse project photos by dragging, scrolling or using the keyboard.",
  },
  {
    name: "showcase-expanding-panels",
    component: "ShowcaseExpandingPanels",
    title: "Expanding project panels",
    category: "showcase",
    description: "Open a photo panel and explore the project in a larger viewer.",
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
  "marketing-integration-marks": {
    title: "Integration marks",
    description: "Product marks for the integration hub and directory.",
    directory: "foundation",
    files: ["integration-marks.tsx", "integration-motion.tsx"],
  },
  "marketing-approval-record": {
    title: "Approval record",
    description: "Export the live matrix’s example decisions as a local PDF.",
    directory: "foundation",
    files: ["approval-record.tsx"],
  },
  "marketing-studio-clock": {
    title: "Studio clock",
    description: "Local time and working days for the studio navigation and footer.",
    directory: "foundation",
    files: ["studio-clock.tsx"],
  },
  "marketing-studio-projects": {
    title: "Studio project viewer",
    description: "A photographic portfolio with a keyboard-accessible image viewer.",
    directory: "foundation",
    files: ["studio-projects.tsx"],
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
  { name: "navigation-floating", id: "top" },
  { name: "hero-scene-switch", id: "product" },
  { name: "logos-quiet-row", id: "customers" },
  { name: "features-open-columns", id: "documents" },
  { name: "features-live-matrix", id: "approvals" },
  { name: "testimonials-customer-stories", id: "story" },
  { name: "pricing-three-plans", id: "pricing" },
  { name: "faq-split", id: "questions" },
  { name: "cta-contained-panel", id: "start" },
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

const STATE_LABEL: Record<string, string> = { success: "Sent", error: "Failed" };

export function getMarketingPreviewViews(block: MarketingBlock) {
  return [
    { label: "Default", href: getMarketingPreviewHref(block.name) },
    ...(block.states ?? []).map((state) => ({
      label: STATE_LABEL[state] ?? state,
      href: getMarketingPreviewHref(block.name, state),
    })),
  ];
}
