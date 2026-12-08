"use client";

import {
  ASSET_CATEGORIES,
  type AssetCollection,
} from "@/globals/constants/icon-categories";
import { NavGroup, NavLink } from "./nav-parts";

const collections: Array<{ id: AssetCollection; name: string; href: string }> = [
  { id: "icons", name: "Icons", href: "/docs/icons" },
  { id: "logos", name: "Logos", href: "/docs/icons/logos" },
  { id: "vectors", name: "Vectors", href: "/docs/icons/vectors" },
];

export function assetCollectionFromPathname(pathname: string): AssetCollection | null {
  if (pathname === "/docs/icons/logos" || pathname.startsWith("/docs/icons/logos/")) {
    return "logos";
  }

  if (pathname === "/docs/icons/vectors" || pathname.startsWith("/docs/icons/vectors/")) {
    return "vectors";
  }

  if (pathname === "/docs/icons") {
    return "icons";
  }

  return null;
}

/** Each collection's size, so the sidebar says what is behind each link. */
const collectionCounts = Object.fromEntries(
  Object.entries(ASSET_CATEGORIES).map(([id, categories]) => [
    id,
    categories.reduce((total, category) => total + category.count, 0),
  ]),
) as Record<AssetCollection, number>;

/**
 * Categories are a filter inside each collection's studio, so the sidebar
 * lists the collections only.
 */
export function IconCollectionNavigation({
  collection,
}: {
  collection: AssetCollection | null;
}) {
  return (
    <NavGroup label="Collections">
      {collections.map((item) => (
        <NavLink
          key={item.id}
          active={collection === item.id}
          count={collectionCounts[item.id]}
          href={item.href}
        >
          {item.name}
        </NavLink>
      ))}
    </NavGroup>
  );
}
