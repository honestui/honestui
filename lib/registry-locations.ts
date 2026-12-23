import { promises as fs } from "node:fs";
import path from "node:path";
import type { Registry } from "shadcn/schema";

import { MARKETING_SHARED_ITEMS } from "@/lib/marketing/catalog";

const registryCatalogHiddenItems = new Set(["use-prefers-reduced-motion"]);

export function getRegistryLocations() {
  return [
    {
      path: path.join(process.cwd(), "registry/default/ui"),
      type: "registry:ui" as const,
      includeInCatalog: true,
    },
    {
      path: path.join(process.cwd(), "registry/default/ui/charts"),
      chartHelpers: true,
      type: "registry:ui" as const,
      includeInCatalog: true,
    },
    {
      path: path.join(process.cwd(), "registry/default/product"),
      type: "registry:component" as const,
      includeInCatalog: true,
      directoriesAsItems: true,
    },
    {
      path: path.join(process.cwd(), "registry/default/blocks"),
      type: "registry:block" as const,
      includeInCatalog: true,
      directoriesAsItems: true,
    },
    // A small set of components shared by the marketing and SaaS examples.
    {
      path: path.join(process.cwd(), "registry/default/blocks/components"),
      type: "registry:component" as const,
      includeInCatalog: true,
    },
    {
      path: path.join(process.cwd(), "registry/default/marketing/blocks"),
      type: "registry:block" as const,
      includeInCatalog: true,
    },
    {
      path: path.join(process.cwd(), "registry/default/saas/blocks"),
      type: "registry:block" as const,
      includeInCatalog: true,
    },
    {
      path: path.join(process.cwd(), "registry/default/examples"),
      type: "registry:example" as const,
    },
    {
      path: path.join(process.cwd(), "registry/default/examples/charts"),
      type: "registry:example" as const,
    },
    {
      path: path.join(process.cwd(), "registry/default/animated"),
      type: "registry:component" as const,
      includeInCatalog: true,
    },
    {
      path: path.join(process.cwd(), "registry/default/examples/animated"),
      type: "registry:example" as const,
    },
    {
      path: path.join(process.cwd(), "registry/default/shaders"),
      type: "registry:component" as const,
      includeInCatalog: true,
    },
    {
      path: path.join(process.cwd(), "registry/default/examples/shaders"),
      type: "registry:example" as const,
    },
    {
      path: path.join(process.cwd(), "lib/hooks"),
      type: "registry:hook" as const,
    },
    {
      path: path.join(process.cwd(), "lib"),
      type: "registry:lib" as const,
    },
  ];
}

export async function getRegistryIndex() {
  const items = await collectRegistryItems(getRegistryLocations());

  return items.filter((item) => item.name !== "registry");
}

export async function getRegistryCatalog(): Promise<Registry> {
  const publicLocations = getRegistryLocations().filter(
    (location) => location.includeInCatalog,
  );
  const items = (await collectRegistryItems(publicLocations)).filter(
    (item) => !registryCatalogHiddenItems.has(item.name),
  );

  return {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "honestui",
    homepage: "https://www.honestui.com",
    items,
  };
}

async function collectRegistryItems(
  locations: ReturnType<typeof getRegistryLocations>,
) {
  const itemsByName = new Map<
    string,
    {
      name: string;
      type: ReturnType<typeof getRegistryLocations>[number]["type"];
    }
  >();

  const addItem = (
    name: string,
    type: ReturnType<typeof getRegistryLocations>[number]["type"],
  ) => {
    if (!itemsByName.has(name)) {
      itemsByName.set(name, { name, type });
    }
  };

  for (const location of locations) {
    const entries = await fs.readdir(location.path, { withFileTypes: true });

    for (const entry of entries) {
      if (entry.isDirectory() && location.directoriesAsItems) {
        // Blocks are directories described by a registry-item.json manifest;
        // other directory items use a same-named entry component file.
        const entryFileName =
          location.type === "registry:block"
            ? "registry-item.json"
            : `${entry.name}.tsx`;
        const hasEntryFile = await fs
          .access(path.join(location.path, entry.name, entryFileName))
          .then(() => true)
          .catch(() => false);

        if (hasEntryFile) {
          addItem(entry.name, location.type);
        }
        continue;
      }

      if (!entry.isFile() || !/\.(?:css|ts|tsx)$/.test(entry.name)) {
        continue;
      }

      // The chart formatter and the regular Tooltip are different modules.
      const name = entry.name.replace(/\.(?:css|ts|tsx)$/, "");
      addItem(location.chartHelpers && name === "tooltip" ? "chart-tooltip" : name, location.type);
    }
  }

  // Shared marketing pieces are groups of files, so no directory lists them.
  if (
    locations.some((location) =>
      location.path.endsWith(path.join("marketing", "blocks")),
    )
  ) {
    for (const name of Object.keys(MARKETING_SHARED_ITEMS)) {
      addItem(name, "registry:component");
    }
  }

  return Array.from(itemsByName.values()).sort((first, second) =>
    first.name.localeCompare(second.name),
  );
}
