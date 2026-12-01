"use client";

import styles from "@/components/docs/layout/docs-shell.module.css";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { isExcludedPage } from "@/globals/constants/docs-sidebar";
import type {
  Folder as PageTreeFolder,
  Node as PageTreeNode,
  Root as PageTreeRoot,
} from "fumadocs-core/page-tree";
import { flattenTree } from "fumadocs-core/page-tree";
import { Add } from "@carbon/icons-react";
import { usePathname } from "next/navigation";
import { useMemo, useState, type ComponentProps } from "react";
import { NavGroup, NavLink, NewChip } from "./nav-parts";
import { isRecentlyReleased } from "./new-pages";

function NavFolderCollapsible({
  defaultOpen,
  ...props
}: ComponentProps<typeof Collapsible>) {
  // Base UI warns if an uncontrolled Collapsible's defaultOpen changes after
  // init (hasActiveChild flips on navigation); freeze the first value to keep
  // Radix's mount-only defaultOpen semantics.
  const [initialOpen] = useState(defaultOpen);
  return <Collapsible defaultOpen={initialOpen} {...props} />;
}

function findFolder(nodes: PageTreeNode[], folderPath: string): PageTreeFolder | undefined {
  for (const node of nodes) {
    if (node.type !== "folder") continue;

    const idPath = node.$id?.replace(/^root:/, "");
    if (node.$ref?.folder === folderPath || idPath === folderPath) return node;

    const nestedFolder = findFolder(node.children, folderPath);
    if (nestedFolder) return nestedFolder;
  }
}

function titleFromSlug(slug: string) {
  return slug.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function buildFoldersFromUrls(nodes: PageTreeNode[], rootFolder: string): PageTreeFolder[] {
  const prefix = `/docs/${rootFolder}/`;
  const folders = new Map<string, PageTreeFolder>();

  for (const page of flattenTree(nodes)) {
    if (!page.url.startsWith(prefix)) continue;

    const relativePath = page.url.slice(prefix.length);
    const [folderSlug, pageSlug] = relativePath.split("/");
    if (!folderSlug || !pageSlug || folderSlug === "ui") continue;

    const folder = folders.get(folderSlug) ?? {
      $id: `root:${rootFolder}/${folderSlug}`,
      type: "folder" as const,
      name: titleFromSlug(folderSlug),
      children: [],
    };

    folder.children.push(page);
    folders.set(folderSlug, folder);
  }

  return [...folders.values()];
}

export function NavMain({
  tree,
  rootFolder,
  label = "Components",
}: {
  tree: PageTreeRoot;
  rootFolder: string;
  label?: string;
}) {
  const pathname = usePathname();

  const folderChildren = useMemo(() => {
    const generatedChildren = findFolder(tree.children, rootFolder)?.children;

    if (generatedChildren?.some((item) => item.type === "folder")) {
      return generatedChildren;
    }

    return buildFoldersFromUrls(tree.children, rootFolder);
  }, [rootFolder, tree.children]);

  if (!folderChildren.some((item) => item.type === "folder")) return null;

  return (
    <NavGroup label={label}>
      {folderChildren.map((item) => {
        if (item.type !== "folder") return null;

        const pages = item.children.filter(
          (child) => child.type === "page" && !isExcludedPage(child.url),
        ) as Extract<PageTreeNode, { type: "page" }>[];

        if (pages.length === 0) return null;

        // A folder with one page is that page.
        if (pages.length === 1) {
          return (
            <NavLink key={item.$id} active={pathname === pages[0].url} href={pages[0].url}>
              <span className="capitalize">{item.name}</span>
            </NavLink>
          );
        }

        const hasActiveChild = pages.some((page) => page.url === pathname);

        return (
          <NavFolderCollapsible
            key={item.$id}
            render={<li />}
            className="group/collapsible"
            defaultOpen={hasActiveChild}
          >
            <CollapsibleTrigger
              className={styles.navItem}
              data-open-path={hasActiveChild ? "" : undefined}
            >
              <span className="capitalize">{item.name}</span>
              {isRecentlyReleased(pages[0].url) && <NewChip />}
              <Add
                aria-hidden="true"
                className="transition-transform duration-200 group-data-open/collapsible:rotate-45 motion-reduce:transition-none"
              />
            </CollapsibleTrigger>
            <CollapsibleContent>
              <ul className={`${styles.navList} ${styles.navSub}`}>
                {pages.map((page) => (
                  <NavLink key={page.$id ?? page.url} active={pathname === page.url} href={page.url}>
                    {item.name === page.name ? "Default" : page.name}
                  </NavLink>
                ))}
              </ul>
            </CollapsibleContent>
          </NavFolderCollapsible>
        );
      })}
    </NavGroup>
  );
}
