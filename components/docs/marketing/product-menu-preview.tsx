"use client";

import { NavigationProduct, RECTO_MENU } from "@/registry/default/marketing/blocks/navigation-product";
import { productSections } from "./preview-links";

const menu = {
  ...RECTO_MENU,
  groups: RECTO_MENU.groups.map((group) => ({
    ...group,
    links: group.links.map((link) => ({ ...link, href: productSections[link.href] ?? link.href })),
  })),
  note: {
    text: "Reviewers are free on every plan.",
    link: { label: "See pricing", href: "/examples/recto#pricing" },
  },
};

export function ProductMenuPreview(props: React.ComponentProps<typeof NavigationProduct>) {
  return <NavigationProduct {...props} menu={menu} />;
}
