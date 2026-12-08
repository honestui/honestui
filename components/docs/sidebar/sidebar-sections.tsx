"use client";

import type { Root as PageTreeRoot } from "fumadocs-core/page-tree";
import {
  ChartComponentOptions,
  ChartHonestyOptions,
  ChartStartedOptions,
  DocumentationOptions,
  IconStartedOptions,
  AiStartedOptions,
  AnimatedStartedOptions,
  MarketingStartedOptions,
  SaasStartedOptions,
  ProductStartedOptions,
  ShaderStartedOptions,
} from "@/globals/constants/docs-sidebar";
import { RenderDefaultOptions } from "./render-default-options";
import {
  AiTreeNavigation,
  AnimatedTreeNavigation,
  DocsTreeNavigation,
  MarketingTreeNavigation,
  SaasTreeNavigation,
  ProductTreeNavigation,
  ShaderTreeNavigation,
} from "./docs-tree-navigation";
import { ExamplesNavigation } from "./examples-navigation";
import { sidebarAreaFromPathname } from "./provider-switcher";
import { useConfig } from "@/hooks/use-config";
import { getDocsFramework } from "@/lib/docs-frameworks";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { NavMain } from "./nav-main";
import {
  assetCollectionFromPathname,
  IconCategoryNavigation,
  IconCollectionNavigation,
} from "./icon-category-navigation";
import { ASSET_CATEGORIES } from "@/globals/constants/icon-categories";

export function SidebarSections({ tree }: { tree: PageTreeRoot }) {
  const pathname = usePathname();
  const framework = useConfig((state) => getDocsFramework(state.docsFramework).id);
  const activeArea = sidebarAreaFromPathname(pathname, framework);
  const assetCollection = assetCollectionFromPathname(pathname);
  const displayedAssetCollection = assetCollection ?? "icons";
  const rootRef = useRef<HTMLDivElement>(null);

  // Previous, next, and search can land on a page whose link is scrolled away.
  useEffect(() => {
    const scroller = rootRef.current?.closest<HTMLElement>('[data-slot="sidebar-content"]');
    const link = scroller?.querySelector('[aria-current="page"]');
    if (!scroller || !link) return;
    const view = scroller.getBoundingClientRect();
    const { top, bottom } = link.getBoundingClientRect();
    if (top < view.top || bottom > view.bottom - 80) {
      scroller.scrollTop += top - view.top - view.height / 2;
    }
  }, [pathname, activeArea]);

  return (
    <div className="contents" ref={rootRef}>
      {activeArea === "components" ? (
        <DocsTreeNavigation tree={tree} />
      ) : activeArea === "product" ? (
        <>
          <RenderDefaultOptions label="Get Started" options={ProductStartedOptions} />
          <ProductTreeNavigation tree={tree} />
        </>
      ) : activeArea === "marketing" ? (
        <>
          <RenderDefaultOptions label="Get Started" options={MarketingStartedOptions} />
          <MarketingTreeNavigation tree={tree} />
        </>
      ) : activeArea === "saas" ? (
        <>
          <RenderDefaultOptions label="Get Started" options={SaasStartedOptions} />
          <SaasTreeNavigation tree={tree} />
        </>
      ) : activeArea === "charts" ? (
        <>
          <RenderDefaultOptions label="Get Started" options={ChartStartedOptions} />
          <NavMain tree={tree} rootFolder="charts" label="Components" />
          <RenderDefaultOptions label="Chart Components" options={ChartComponentOptions} />
          <RenderDefaultOptions label="Honesty" options={ChartHonestyOptions} />
          <RenderDefaultOptions label="Documentation" options={DocumentationOptions} />
        </>
      ) : activeArea === "icons" ? (
        <>
          <RenderDefaultOptions label="Get Started" options={IconStartedOptions} />
          <IconCollectionNavigation collection={assetCollection} />
          <IconCategoryNavigation
            categories={ASSET_CATEGORIES[displayedAssetCollection]}
            collection={displayedAssetCollection}
          />
        </>
      ) : activeArea === "shaders" ? (
        <>
          <RenderDefaultOptions label="Get Started" options={ShaderStartedOptions} />
          <ShaderTreeNavigation tree={tree} />
        </>
      ) : activeArea === "ai" ? (
        <>
          <RenderDefaultOptions label="Get Started" options={AiStartedOptions} />
          <AiTreeNavigation tree={tree} />
        </>
      ) : activeArea === "examples" ? (
        <ExamplesNavigation />
      ) : (
        <>
          <RenderDefaultOptions label="Get Started" options={AnimatedStartedOptions} />
          <AnimatedTreeNavigation tree={tree} />
        </>
      )}
    </div>
  );
}
