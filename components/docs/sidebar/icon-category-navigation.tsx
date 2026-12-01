"use client";

import type {
  AssetCollection,
  IconCategorySummary,
} from "@/globals/constants/icon-categories";
import { usePathname } from "next/navigation";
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

  if (pathname === "/docs/icons" || pathname.startsWith("/docs/icons/categories/")) {
    return "icons";
  }

  return null;
}

export function IconCollectionNavigation({
  collection,
}: {
  collection: AssetCollection | null;
}) {
  return (
    <NavGroup label="Collections">
      {collections.map((item) => (
        <NavLink key={item.id} active={collection === item.id} href={item.href}>
          {item.name}
        </NavLink>
      ))}
    </NavGroup>
  );
}

export function IconCategoryNavigation({
  categories,
  collection = "icons",
}: {
  categories: IconCategorySummary[];
  collection?: AssetCollection;
}) {
  const pathname = usePathname();
  const collectionSegment = collection === "icons" ? "" : `/${collection}`;

  return (
    <NavGroup label="Categories">
      {categories.map((category) => {
        const url = `/docs/icons${collectionSegment}/categories/${category.slug}`;

        return (
          <NavLink key={category.slug} active={pathname === url} count={category.count} href={url}>
            {category.name}
          </NavLink>
        );
      })}
    </NavGroup>
  );
}
