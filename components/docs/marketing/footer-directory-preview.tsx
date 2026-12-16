"use client";

import {
  FooterDirectory,
  RECTO_GROUPS,
  RECTO_LANGUAGES,
} from "@/registry/default/marketing/blocks/footer-directory";
import { productSections, support } from "./preview-links";

const destinations: Record<string, string> = {
  ...productSections,
  "#pricing": "/examples/blocks/pricing-three-plans",
  "#guides": "/examples/blocks/features-sticky-steps",
  "#templates": "/examples/saas/onboarding-first-run",
  "#changelog": "/docs/changelog",
  "#status": "/examples/blocks/footer-minimal",
  "#about": "/examples/recto",
  "#customers": "/examples/blocks/testimonials-customer-stories",
  "#help-center": "/examples/blocks/faq-centered",
  "#contact": support.href,
  "#security": "/examples/saas/settings-security",
};

// Preserve translated labels for the pages the demo actually includes.
function connected(source: typeof RECTO_GROUPS) {
  return source.map((group) => ({
    ...group,
    links: group.links
      .filter((link) => link.href in destinations)
      .map((link) => ({
        ...link,
        href: destinations[link.href],
      })),
  }));
}

const utilityLinks = [{ label: "Honest UI", href: "/docs/marketing" }];
const groups = connected(RECTO_GROUPS);
const languages = RECTO_LANGUAGES.map((locale) => ({
  ...locale,
  groups: connected(locale.groups),
  utilityLinks,
}));

export function FooterDirectoryPreview() {
  return (
    <FooterDirectory
      homeHref="/examples/recto"
      groups={groups}
      languages={languages}
      utilityLinks={utilityLinks}
    />
  );
}
