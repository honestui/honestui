/** The examples share two fictional sites. The reusable blocks own no application routes. */
const block = (name: string) => `/examples/blocks/${name}`;
const saas = (name: string) => `/examples/saas/${name}`;
const link = (label: string, href: string) => ({ label, href });

export const start = link("Start free", saas("auth-sign-up-steps"));
export const demo = link("Book a demo", block("contact-demo-request"));
export const support = link("Contact support", block("contact-split-form"));
export const sales = link("Talk to sales", demo.href);
const logIn = link("Log in", saas("auth-sign-in"));
const pricing = link("Pricing", block("pricing-three-plans"));
const customers = link("Customers", block("testimonials-customer-stories"));
const guides = link("Guides", block("features-sticky-steps"));
const work = link("Work", block("showcase-drag-gallery"));
const studio = link("Studio", block("process-timeline-scrub"));
const services = link("Services", block("features-hover-index"));
const project = link("Start a project", block("contact-studio-inquiry"));
const editorialLinks = [link("See the work", work.href), project];
const productNav = { homeHref: "/examples/recto", logIn, action: start };

export const productSections: Record<string, string> = {
  "#documents": saas("data-documents-table"),
  "#versions": block("features-before-after"),
  "#search": saas("command-palette"),
  "#approvals": saas("data-approval-board"),
  "#schedules": block("cta-product-supported"),
  "#audit": saas("dashboard-activity-stream"),
};

export const previewLinks: Record<string, Record<string, unknown>> = {
  "navigation-product": { ...productNav, links: [customers, pricing, guides], sticky: true },
  "navigation-floating": {
    ...productNav,
    links: [
      link("Product", "#product"),
      link("Customers", "#customers"),
      link("Pricing", "#pricing"),
      guides,
    ],
    note: { text: "Explore the product", link: link("Tour the workspace", saas("shell-sidebar")) },
  },
  "navigation-editorial": {
    homeHref: block("hero-editorial-statement"),
    contact: project,
    links: [work, studio],
    menuLinks: [
      work,
      studio,
      services,
      link("Process", block("showcase-expanding-panels")),
      link("Contact", project.href),
    ],
    latest: {
      label: "Casa da Vila, Óbidos",
      href: block("showcase-expanding-panels"),
      image: { src: "/marketing/casa.webp", alt: "" },
    },
  },
  "hero-centered-product": { actions: [start, link("See how it works", block("features-split-spotlight"))] },
  "hero-split-product": { actions: [start, demo] },
  "hero-scene-switch": { actions: [start, demo] },
  "hero-dither-reveal": { actions: editorialLinks },
  "hero-editorial-statement": { links: editorialLinks },
  "hero-weight-field": { links: editorialLinks },
  "pricing-single-offer": {
    actions: [link("Request a week", `${project.href}?start={week}`)],
    bookLabel: "Request",
  },
  "pricing-usage": {
    action: link("Get started", start.href),
    contact: link("Talk to us about volume", demo.href),
  },
  "integrations-directory": { request: link("Ask for one", `${support.href}?topic=Something%20else`) },
  "cta-dither-band": { successAction: link("Continue to sign up", start.href) },
  "cta-contained-panel": { actions: [start, demo] },
  "cta-oversized-link": { href: project.href },
  "cta-product-supported": { actions: [start, demo] },
  "cta-editorial-statement": { actions: [start] },
  "cta-globe": { actions: [start, sales] },
  "footer-minimal": {
    homeHref: block("hero-install-command"),
    links: [
      link("Docs", "/docs/developers"),
      link("Pricing", block("pricing-usage")),
      link("Usage", saas("dashboard-usage-limits")),
      link("Changelog", "/docs/changelog"),
      link("GitHub", "https://github.com/honestui/honestui"),
    ],
    legalLinks: [link("Privacy", "/privacy"), link("Contact", support.href)],
  },
  "footer-studio": {
    linkGroups: [
      { label: "Explore", links: [work, studio, services] },
      {
        label: "Enquiries",
        links: [
          project,
          link("Availability", block("cta-oversized-link")),
          link("Pricing", block("pricing-single-offer")),
        ],
      },
    ],
  },
};
