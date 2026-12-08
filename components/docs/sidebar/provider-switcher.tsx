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
import { useConfig } from "@/hooks/use-config";
import { getDocsFramework, type DocsFramework } from "@/lib/docs-frameworks";
import {
  AiAreaIcon,
  AnimatedAreaIcon,
  ChartsAreaIcon,
  ComponentsAreaIcon,
  ExamplesAreaIcon,
  IconsAreaIcon,
  MarketingAreaIcon,
  SaasAreaIcon,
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
  /** Names what is inside the area, not what it aspires to be. */
  tagline: string;
  href: string;
  /** Path prefixes owned by this area besides `href` and its children. */
  owns?: string[];
  icon: React.ComponentType<ProductAreaIconProps>;
  html?: true;
}

interface ProductAreaGroup {
  /**
   * Accessible name only. The rows name themselves, so a visible heading
   * would repeat them; a rule between groups is the only visual grouping.
   */
  label: string;
  areas: ProductAreaMeta[];
}

/**
 * The single source for the switcher: order, grouping, copy, and which paths
 * belong to which area. `/docs` is the fallback area, so it must stay first.
 */
const PRODUCT_AREA_GROUPS: ProductAreaGroup[] = [
  {
    label: "Components",
    areas: [
      {
        id: "components",
        name: "UI Components",
        tagline: "Buttons, inputs, dialogs",
        href: "/docs",
        icon: ComponentsAreaIcon,
        html: true,
      },
      {
        id: "product",
        name: "Product Components",
        tagline: "Grids, filters, uploads",
        href: "/docs/product",
        icon: ProductAreaIcon,
      },
      {
        id: "marketing",
        name: "Marketing Blocks",
        tagline: "Heroes, pricing, footers",
        href: "/docs/marketing",
        icon: MarketingAreaIcon,
      },
      {
        id: "saas",
        name: "SaaS Blocks",
        tagline: "Shells, settings, billing",
        href: "/docs/saas",
        icon: SaasAreaIcon,
      },
      {
        id: "animated",
        name: "Animated Components",
        tagline: "Dock, marquee, text reveal",
        href: "/docs/animated",
        icon: AnimatedAreaIcon,
      },
      {
        id: "ai",
        name: "AI Components",
        tagline: "Chat, agents, voice",
        href: "/docs/ai",
        icon: AiAreaIcon,
      },
    ],
  },
  {
    label: "Visuals",
    areas: [
      {
        id: "charts",
        name: "Charts",
        tagline: "Line, bar, heatmap",
        href: "/docs/charts",
        owns: ["/docs/chart-"],
        icon: ChartsAreaIcon,
        html: true,
      },
      {
        id: "icons",
        name: "Icons & Assets",
        tagline: "Icon set, logos, vectors",
        href: "/docs/icons",
        icon: IconsAreaIcon,
        html: true,
      },
      {
        id: "shaders",
        name: "Shaders",
        tagline: "Grain, dither, light rays",
        href: "/docs/shaders",
        icon: ShadersAreaIcon,
        html: true,
      },
    ],
  },
  {
    label: "Showcase",
    areas: [
      {
        id: "examples",
        name: "Examples",
        tagline: "Landing page, dashboard",
        href: "/docs/examples",
        icon: ExamplesAreaIcon,
      },
    ],
  },
];

const PRODUCT_AREAS = PRODUCT_AREA_GROUPS.flatMap((group) => group.areas);
const FALLBACK_AREA = PRODUCT_AREAS[0];

function ownsPathname(area: ProductAreaMeta, pathname: string) {
  return (
    pathname === area.href ||
    pathname.startsWith(`${area.href}/`) ||
    (area.owns?.some((prefix) => pathname.startsWith(prefix)) ?? false)
  );
}

export function areaFromPathname(pathname: string): ProductArea {
  const match = PRODUCT_AREAS.find(
    (area) => area !== FALLBACK_AREA && ownsPathname(area, pathname),
  );

  return (match ?? FALLBACK_AREA).id;
}

export function areaNameFromPathname(pathname: string) {
  const area = areaFromPathname(pathname);
  return PRODUCT_AREAS.find((item) => item.id === area)!.name;
}

function supportsFramework(area: ProductAreaMeta, framework: DocsFramework) {
  return framework === "react" || area.html === true;
}

export function sidebarAreaFromPathname(pathname: string, framework: DocsFramework): ProductArea {
  const active = PRODUCT_AREAS.find((area) => area.id === areaFromPathname(pathname));
  return active && supportsFramework(active, framework) ? active.id : FALLBACK_AREA.id;
}

export function ProviderSwitcher() {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const framework = useConfig((state) => getDocsFramework(state.docsFramework).id);
  const activeArea = sidebarAreaFromPathname(pathname, framework);
  const groups = PRODUCT_AREA_GROUPS
    .map((group) => ({ ...group, areas: group.areas.filter((area) => supportsFramework(area, framework)) }))
    .filter((group) => group.areas.length > 0);
  const displayed = PRODUCT_AREAS.find((area) => area.id === activeArea)!;
  const DisplayedIcon = displayed.icon;
  const activeItemRef = useRef<HTMLAnchorElement>(null);

  return (
    <DropdownMenu
      onOpenChange={(open) => {
        if (!open) return;
        // Start on the current area instead of the first row, so the
        // highlight and the selection are one row when the menu opens.
        // Two frames: the popup must mount and take its own focus first.
        requestAnimationFrame(() =>
          requestAnimationFrame(() =>
            activeItemRef.current?.focus({ preventScroll: true }),
          ),
        );
      }}
    >
      <DropdownMenuTrigger
        aria-label={`Library: ${displayed.name}`}
        className={styles.switcher}
      >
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
              {group.areas.map((area) => {
                const isActive = activeArea === area.id;

                return (
                  // No selected fill: the fill is the highlight's alone, so
                  // two rows never look alike. The blue tile marks selection.
                  <MenuPrimitive.LinkItem
                    key={area.id}
                    ref={isActive ? activeItemRef : undefined}
                    closeOnClick
                    // One area is always current, so rows are radios:
                    // assistive tech announces the current one as checked.
                    role="menuitemradio"
                    aria-checked={isActive}
                    onClick={() => {
                      if (isMobile) setOpenMobile(false);
                    }}
                    render={<Link href={area.href} />}
                    className={styles.areaRow}
                  >
                    <span className={styles.areaTile} data-current={isActive ? "" : undefined}>
                      <area.icon />
                    </span>
                    <span className={styles.areaText}>
                      <span>{area.name}</span>
                      <span>{area.tagline}</span>
                    </span>
                  </MenuPrimitive.LinkItem>
                );
              })}
            </DropdownMenuGroup>
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
