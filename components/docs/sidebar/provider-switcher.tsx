"use client";

import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { ChevronsUpDown } from "honestui/icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import styles from "@/components/docs/layout/docs-shell.module.css";
import { useSidebar } from "@/components/ui/sidebar";
import {
  ChartsAreaIcon,
  ComponentsAreaIcon,
  ExamplesAreaIcon,
  IconsAreaIcon,
  ProductAreaIcon,
  ShadersAreaIcon,
  type ProductAreaIconProps,
} from "./product-area-icons";

export type ProductArea =
  | "components"
  | "product"
  | "charts"
  | "icons"
  | "marketing"
  | "saas"
  | "animated"
  | "ai"
  | "shaders"
  | "examples";

interface ProductAreaMeta {
  id: ProductArea;
  name: string;
  shortName?: string;
  href: string;
  owns?: string[];
}

interface Library {
  name: string;
  tagline: string;
  icon: React.ComponentType<ProductAreaIconProps>;
  areas: ProductAreaMeta[];
}

// The first area is the landing page. Keep /docs first as the route fallback.
const LIBRARY_GROUPS: { label: string; libraries: Library[] }[] = [
  {
    label: "Building blocks",
    libraries: [
      {
        name: "Components",
        tagline: "UI, product, animated, AI",
        icon: ComponentsAreaIcon,
        areas: [
          { id: "components", name: "UI Components", shortName: "UI", href: "/docs" },
          { id: "product", name: "Product Components", shortName: "Product", href: "/docs/product" },
          { id: "animated", name: "Animated Components", shortName: "Animated", href: "/docs/animated" },
          { id: "ai", name: "AI Components", shortName: "AI", href: "/docs/ai" },
        ],
      },
      {
        name: "Blocks",
        tagline: "Marketing and SaaS",
        icon: ProductAreaIcon,
        areas: [
          { id: "marketing", name: "Marketing Blocks", shortName: "Marketing", href: "/docs/marketing" },
          { id: "saas", name: "SaaS Blocks", shortName: "SaaS", href: "/docs/saas" },
        ],
      },
    ],
  },
  {
    label: "Visuals",
    libraries: [
      {
        name: "Charts",
        tagline: "Line, bar, heatmap",
        icon: ChartsAreaIcon,
        areas: [
          { id: "charts", name: "Charts", href: "/docs/charts", owns: ["/docs/chart-"] },
        ],
      },
      {
        name: "Icons & Assets",
        tagline: "Icon set, logos, vectors",
        icon: IconsAreaIcon,
        areas: [{ id: "icons", name: "Icons & Assets", href: "/docs/icons" }],
      },
      {
        name: "Shaders",
        tagline: "Grain, dither, light rays",
        icon: ShadersAreaIcon,
        areas: [{ id: "shaders", name: "Shaders", href: "/docs/shaders" }],
      },
    ],
  },
  {
    label: "Showcase",
    libraries: [
      {
        name: "Examples",
        tagline: "Landing page, dashboard",
        icon: ExamplesAreaIcon,
        areas: [{ id: "examples", name: "Examples", href: "/docs/examples" }],
      },
    ],
  },
];

const PRODUCT_AREAS = LIBRARY_GROUPS.flatMap((group) =>
  group.libraries.flatMap((library) => library.areas),
);
const FALLBACK_AREA = PRODUCT_AREAS[0];

function ownsPathname(area: ProductAreaMeta, pathname: string) {
  return (
    pathname === area.href ||
    pathname.startsWith(`${area.href}/`) ||
    (area.owns?.some((prefix) => pathname.startsWith(prefix)) ?? false)
  );
}

export function areaFromPathname(pathname: string): ProductArea {
  const match = PRODUCT_AREAS.find((area) => area !== FALLBACK_AREA && ownsPathname(area, pathname));

  return (match ?? FALLBACK_AREA).id;
}

export function libraryFromPathname(pathname: string) {
  if (!pathname.startsWith("/docs/") && pathname !== "/docs") return undefined;
  const area = areaFromPathname(pathname);
  return LIBRARY_GROUPS.flatMap((group) => group.libraries).find((library) =>
    library.areas.some((item) => item.id === area),
  );
}

export function areaNameFromPathname(pathname: string) {
  const area = areaFromPathname(pathname);
  return PRODUCT_AREAS.find((item) => item.id === area)!.name;
}

export function ProviderSwitcher() {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const activeArea = areaFromPathname(pathname);
  const groups = LIBRARY_GROUPS;
  const displayed = groups
    .flatMap((group) => group.libraries)
    .find((library) => library.areas.some((area) => area.id === activeArea))!;
  const DisplayedIcon = displayed.icon;
  const activeItemRef = useRef<HTMLAnchorElement>(null);

  return (
    <>
      <DropdownMenu
        onOpenChange={(open) => {
          if (!open) return;
          // Start on the current area instead of the first row, so the
          // highlight and the selection are one row when the menu opens.
          // Two frames: the popup must mount and take its own focus first.
          requestAnimationFrame(() =>
            requestAnimationFrame(() => activeItemRef.current?.focus({ preventScroll: true })),
          );
        }}
      >
        <DropdownMenuTrigger aria-label={`Library: ${displayed.name}`} className={styles.switcher}>
          <span className={styles.areaTile} data-current="">
            <DisplayedIcon />
          </span>
          <span className={styles.switcherText}>
            <span>{displayed.name}</span>
            <span>{displayed.tagline}</span>
          </span>
          <ChevronsUpDown aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          side="bottom"
          sideOffset={6}
          className="w-(--anchor-width) rounded-[16px] p-1.5"
        >
          {groups.map((group, index) => (
            <div key={group.label} className="contents">
              {index > 0 && <DropdownMenuSeparator />}
              <DropdownMenuGroup aria-label={group.label}>
                {group.libraries.map((library) => {
                  const isActive = library === displayed;

                  return (
                    // No selected fill: the fill is the highlight's alone, so
                    // two rows never look alike. The blue tile marks selection.
                    <MenuPrimitive.LinkItem
                      key={library.name}
                      ref={isActive ? activeItemRef : undefined}
                      closeOnClick
                      // One area is always current, so rows are radios:
                      // assistive tech announces the current one as checked.
                      role="menuitemradio"
                      aria-checked={isActive}
                      onClick={() => {
                        if (isMobile) setOpenMobile(false);
                      }}
                      render={<Link href={library.areas[0].href} />}
                      className={styles.areaRow}
                    >
                      <span className={styles.areaTile} data-current={isActive ? "" : undefined}>
                        <library.icon />
                      </span>
                      <span className={styles.areaText}>
                        <span>{library.name}</span>
                        <span>{library.tagline}</span>
                      </span>
                    </MenuPrimitive.LinkItem>
                  );
                })}
              </DropdownMenuGroup>
            </div>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {displayed.areas.length > 1 && (
        <div role="group" aria-label={displayed.name} className={styles.collectionLinks}>
          {displayed.areas.map((area) => (
            <Link
              key={area.id}
              href={area.href}
              aria-current={area.id === activeArea ? "location" : undefined}
              onClick={() => {
                if (isMobile) setOpenMobile(false);
              }}
            >
              {area.shortName}
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
