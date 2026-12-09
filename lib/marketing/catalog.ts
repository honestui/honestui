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
    description: "A software header with one grouped menu that previews each feature, a few links, and one action.",
    previewHeight: { desktop: 760, mobile: 720 },
  },
  {
    name: "navigation-floating",
    component: "NavigationFloating",
    title: "Floating navigation",
    category: "navigation",
    description: "A compact bar set in from the edges, with one highlight gliding between links, that narrows and lifts on scroll.",
    previewHeight: { desktop: 760, mobile: 720 },
  },
  {
    name: "navigation-editorial",
    component: "NavigationEditorial",
    title: "Editorial navigation",
    category: "navigation",
    description: "A prominent wordmark with the studio's local time, very few links, and a full-screen menu set large.",
    previewHeight: { desktop: 760, mobile: 720 },
  },
  {
    name: "hero-centered-product",
    component: "HeroCenteredProduct",
    title: "Centered hero with wide product preview",
    category: "heroes",
    description: "A short message on the center line above a wider product the visitor can approve, which settles the document.",
  },
  {
    name: "hero-split-product",
    component: "HeroSplitProduct",
    title: "Split hero with product preview",
    category: "heroes",
    description: "Copy on the content edge; the page under review and its approval panel on a stage that runs off the page.",
  },
  {
    name: "hero-editorial-statement",
    component: "HeroEditorialStatement",
    title: "Editorial statement hero",
    category: "heroes",
    description: "A full-bleed photograph with the headline set into its sky; the studio's signs appear on the building.",
  },
  {
    name: "logos-quiet-row",
    component: "LogosQuietRow",
    title: "Quiet logo row",
    category: "logos",
    description: "A row of large logos; a note of each customer's latest sign-off glides along to sit under them.",
  },
  {
    name: "logos-divided-grid",
    component: "LogosDividedGrid",
    title: "Divided customer grid",
    category: "logos",
    description: "Logos on flat tiles, with industry filters that pick out each sector's customers.",
  },
  {
    name: "logos-customer-context",
    component: "LogosCustomerContext",
    title: "Logos with customer context",
    category: "logos",
    description: "Customers with what they use it for; choosing one opens the page they approve, at real scale.",
  },
  {
    name: "features-open-columns",
    component: "FeaturesOpenColumns",
    title: "Open benefit columns",
    category: "features",
    description: "Three benefits under one band of product pictures; hovering a column plays its moment.",
  },
  {
    name: "features-split-spotlight",
    component: "FeaturesSplitSpotlight",
    title: "Split feature spotlight",
    category: "features",
    description: "One feature beside its picture. Its three details are tabs that turn the approval panel to each one.",
  },
  {
    name: "features-asymmetric-grid",
    component: "FeaturesAsymmetricGrid",
    title: "Asymmetric feature grid",
    category: "features",
    description: "A dominant panel and two beside it, each a working piece of the product: filter the library, pick a day, read any month.",
  },
  {
    name: "testimonials-signature-quote",
    component: "TestimonialsSignatureQuote",
    title: "Signature quote",
    category: "testimonials",
    description: "One quote set large beside a full-bleed customer photo; the sign-off it describes sits beside the person, and pointing at the claim lights up the people it names.",
  },
  {
    name: "testimonials-editorial-grid",
    component: "TestimonialsEditorialGrid",
    title: "Editorial quote grid",
    category: "testimonials",
    description: "The chosen quote leads at display size with its record; the others wait in the margin.",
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
    description: "Three plans that work out each total for the team size you enter, with the recommendation moving to the plan that fits.",
  },
  {
    name: "pricing-single-offer",
    component: "PricingSingleOffer",
    title: "Single offer",
    category: "pricing",
    description: "One fixed-price offer and the week it buys, drawn as days. Pick an open week and every day and inclusion takes its date.",
  },
  {
    name: "pricing-usage",
    component: "PricingUsage",
    title: "Usage-based pricing",
    category: "pricing",
    description: "A volume estimator with each tier's rate drawn on the slider's own scale, and the arithmetic in view.",
  },
  {
    name: "faq-centered",
    component: "FaqCentered",
    title: "Centered questions",
    category: "faqs",
    description: "Large topic tabs; the person who answers each topic sits above its questions.",
  },
  {
    name: "faq-split",
    component: "FaqSplit",
    title: "Split questions with contact",
    category: "faqs",
    description: "A headline across the page, then a searchable list beside the people who answer.",
  },
  {
    name: "faq-open-grid",
    component: "FaqOpenGrid",
    title: "Open question grid",
    category: "faqs",
    description: "Every answer in view, each with a small piece of the product to try what it says.",
  },
  {
    name: "cta-editorial-statement",
    component: "CtaEditorialStatement",
    title: "Editorial closing statement",
    category: "ctas",
    description: "A large closing line with one action, and the same document sent for feedback or for approval.",
  },
  {
    name: "cta-contained-panel",
    component: "CtaContainedPanel",
    title: "Contained action panel",
    category: "ctas",
    description: "A dark panel to drop a document on, which shows who it would go to for approval.",
  },
  {
    name: "cta-product-supported",
    component: "CtaProductSupported",
    title: "Closing message with product crop",
    category: "ctas",
    description: "The closing line over a working approval setup whose route shows who is asked on which day.",
  },
  {
    name: "footer-minimal",
    component: "FooterMinimal",
    title: "Minimal footer",
    category: "footers",
    description: "Brand, links, and the last ninety days of delivery as a full-width strip that reads out any day.",
  },
  {
    name: "footer-directory",
    component: "FooterDirectory",
    title: "Product directory footer",
    category: "footers",
    description: "Brand and language switch in one row, the brand's sentence set large, then four link groups.",
  },
  {
    name: "footer-studio",
    component: "FooterStudio",
    title: "Studio footer",
    category: "footers",
    description: "A large invitation, a copyable email, the studio's local time, and an oversized wordmark.",
  },
  {
    name: "contact-split-form",
    component: "ContactSplitForm",
    title: "Split contact form",
    category: "contact",
    description: "A form that opens like a letter: its To line names who will read the message as a topic or person is chosen.",
    states: ["success", "error"],
  },
  {
    name: "contact-demo-request",
    component: "ContactDemoRequest",
    title: "Demo request",
    category: "contact",
    description: "Book a time with the host; the held time fills in as you choose, and sending books it.",
    states: ["success", "error"],
  },
  {
    name: "contact-studio-inquiry",
    component: "ContactStudioInquiry",
    title: "Studio inquiry",
    category: "contact",
    description: "A project brief that writes itself out as a letter beside the form.",
    states: ["success", "error"],
  },
  {
    name: "hero-weight-field",
    component: "HeroWeightField",
    title: "Responsive weight headline",
    category: "heroes",
    description: "A poster headline that owns the first screen; letters thicken near the pointer.",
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
    description: "A full-width headline over a working terminal: it types the install, the API call and its response, then prints approval callbacks.",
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
    description: "A docked switcher whose selected segment fills as it plays, above a large product frame.",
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
    description: "An index of services set large; a picture docks beside the row in view and glides from row to row.",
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
    title: "Counting figures",
    category: "stats",
    description: "Four large figures, two by two, that count from where teams were to where they are now, each over a bar that keeps the old value in view.",
  },
  {
    name: "stats-range-chart",
    component: "StatsRangeChart",
    title: "Metric with range chart",
    category: "stats",
    description: "One metric over a chart you can scrub, with the figure following the point under the pointer.",
  },
  {
    name: "logos-marquee",
    component: "LogosMarquee",
    title: "Logo marquee",
    category: "logos",
    description: "A large sentence over two edge-to-edge rows of logos drifting in opposite directions.",
  },
  {
    name: "integrations-hub",
    component: "IntegrationsHub",
    title: "Integration hub",
    category: "integrations",
    description: "The product in the middle, tools on either side; it walks through each connection until someone points at one.",
  },
  {
    name: "integrations-directory",
    component: "IntegrationsDirectory",
    title: "Searchable integration directory",
    category: "integrations",
    description: "A searchable shelf of integrations; the one you pick plays a live flow of what moves between the tool and the product.",
  },
  {
    name: "process-timeline-scrub",
    component: "ProcessTimelineScrub",
    title: "Scrubbable timeline",
    category: "process",
    description: "Weeks to scale with a playhead; drag and each stage's deliverables tick off.",
  },
  {
    name: "testimonials-quote-wall",
    component: "TestimonialsQuoteWall",
    title: "Scrolling quote wall",
    category: "testimonials",
    description: "Columns of quotes drifting inside a flat, inset panel, paused on hover and focus.",
  },
  {
    name: "testimonials-card-stack",
    component: "TestimonialsCardStack",
    title: "Quote card stack",
    category: "testimonials",
    description: "Large quotes on a stack of cards, with an index of everyone quoted.",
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
    description: "A sticky comparison table with a switch that hides everything the plans share.",
  },
  {
    name: "pricing-guilloche-pass",
    component: "PricingGuillochePass",
    title: "Membership pass",
    category: "pricing",
    description: "A membership shown as an engraved pass that prints your name as you type, with the issues it brings.",
  },
  {
    name: "cta-dither-band",
    component: "CtaDitherBand",
    title: "Closing band with dither wave",
    category: "ctas",
    description: "A dark poster band: dither above, the closing line and an email field on flat ground below.",
  },
  {
    name: "cta-oversized-link",
    component: "CtaOversizedLink",
    title: "Oversized link",
    category: "ctas",
    description: "One very large link, and the studio's year as a planning board to choose a start month.",
  },
  {
    name: "cta-globe",
    component: "CtaGlobe",
    title: "Closing with globe",
    category: "ctas",
    description: "A closing line beside a draggable globe, with each place's local time.",
  },
  {
    name: "showcase-drag-gallery",
    component: "ShowcaseDragGallery",
    title: "Draggable project rail",
    category: "showcase",
    description: "A rail of projects you drag, scroll, or step through, with a scrub bar that shows where you are.",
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
