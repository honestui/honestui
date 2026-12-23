import type { RegistryItem } from "shadcn/schema";
import { ts } from "ts-morph";
import { promises as fs } from "node:fs";
import path from "node:path";

import { getMarketingBlock, MARKETING_SHARED_ITEMS } from "@/lib/marketing/catalog";
import { getRegistryLocations } from "@/lib/registry-locations";
import { getSaasBlock } from "@/lib/saas/catalog";
import { Index } from "@/registry/__index__";
import site from "../package.json";

export function getRegistryComponent(name: string) {
  return Index[name]?.component;
}

export async function getRegistryItem(name: string) {
  if (!/^[a-z0-9-]+(?:\.(?:css|ts|tsx))?$/.test(name)) {
    return null;
  }

  const blockItem = await getBlockItem(name);
  if (blockItem) {
    return blockItem;
  }

  const marketingItem = await getMarketingItem(name);
  if (marketingItem) {
    return marketingItem;
  }

  const saasItem = await getSaasItem(name);
  if (saasItem) {
    return saasItem;
  }

  const locations = getRegistryLocations();
  const fileNames = path.extname(name)
    ? [name]
    : [`${name}.tsx`, `${name}.ts`, `${name}.css`];
  const candidates = locations.flatMap((location) =>
    fileNames.map((fileName) => ({
      path: path.join(location.path, fileName),
      type: location.type,
    })),
  );
  if (name === "chart-tooltip") {
    candidates.unshift({
      path: path.join(process.cwd(), "registry/default/ui/charts/tooltip.tsx"),
      type: "registry:ui",
    });
  }
  const productCandidate = {
    path: path.join(
      process.cwd(),
      "registry",
      "default",
      "product",
      name,
      `${name}.tsx`,
    ),
    type: "registry:component" as const,
  };
  const hasProductEntry = await fs
    .access(productCandidate.path)
    .then(() => true)
    .catch(() => false);

  if (hasProductEntry) {
    candidates.unshift(productCandidate);
  }

  let registryFile: (typeof candidates)[number] | undefined;

  for (const candidate of candidates) {
    try {
      await fs.access(candidate.path);
      registryFile = candidate;
      break;
    } catch {
      // Try the next supported registry location.
    }
  }

  if (!registryFile) {
    return null;
  }

  const isAnimatedComponent = registryFile.path.includes(
    `${path.sep}registry${path.sep}default${path.sep}animated${path.sep}`,
  );
  const isShaderComponent = registryFile.path.includes(
    `${path.sep}registry${path.sep}default${path.sep}shaders${path.sep}`,
  );
  const shaderFiles = isShaderComponent
    ? await getShaderFiles(registryFile.path)
    : null;
  const productFiles = registryFile.path.includes(
    `${path.sep}registry${path.sep}default${path.sep}product${path.sep}`,
  )
    ? await getProductItemFiles(registryFile.path)
    : null;

  const typedItem = {
    name,
    type: registryFile.type,
    files:
      shaderFiles ??
      productFiles ?? [
        {
          path: registryFile.path,
          type: registryFile.type,
          ...(isAnimatedComponent && {
            target: `components/animated/${path.basename(registryFile.path)}`,
          }),
        },
      ],
  } as RegistryItem;

  const files = typedItem.files || [];

  // Read every file concurrently, the reads are independent of each other.
  const processedFiles = await Promise.all(
    files.map(async (file) => {
      let content = await getFileContent(file);
      let relativePath = path.relative(process.cwd(), file.path);
      // Chart helpers install alongside other UI files. Keep their imports
      // relative and distinguish the chart formatter from the UI tooltip.
      if (path.dirname(relativePath) === path.join("registry/default/ui/charts")) {
        content = content
          .replaceAll("@/components/ui/charts/", "./")
          .replace(/(["'])\.\/tooltip\1/g, "$1./chart-tooltip$1");
        if (name === "chart-tooltip") {
          relativePath = path.join(path.dirname(relativePath), "chart-tooltip.tsx");
        }
      }

      return {
        ...file,
        content,
        path: relativePath,
      };
    }),
  );

  // Fix file paths.
  const finalFiles = fixFilePaths(processedFiles);
  const { dependencies, registryDependencies } = getDependencies(
    processedFiles.map((file) => file.content),
  );
  const bundledNames = new Set(
    processedFiles.flatMap((file) => [
      path.basename(file.path),
      path.basename(file.path, path.extname(file.path)),
    ]),
  );
  const externalRegistryDependencies = registryDependencies.filter(
    (dependency) => !bundledNames.has(dependency),
  );

  return {
    ...typedItem,
    ...(dependencies.length > 0 && { dependencies }),
    ...(externalRegistryDependencies.length > 0 && {
      registryDependencies: externalRegistryDependencies,
    }),
    files: finalFiles,
  };
}

type BlockManifest = {
  name?: string;
  title?: string;
  description?: string;
  categories?: string[];
  docs?: string;
  dependencies?: string[];
  registryDependencies?: string[];
};

/**
 * Blocks are directories under `registry/default/blocks/<name>/` holding a
 * `registry-item.json` manifest plus the block's `app/`, `components/`,
 * `lib/`, and `hooks/` files. Every file installs at its path relative to the
 * block directory, so a block can ship pages and config alongside components.
 */
async function getBlockItem(name: string) {
  const blockDir = path.join(
    process.cwd(),
    "registry",
    "default",
    "blocks",
    name,
  );
  const manifestPath = path.join(blockDir, "registry-item.json");

  let manifest: BlockManifest;
  try {
    manifest = JSON.parse(await fs.readFile(manifestPath, "utf-8"));
  } catch {
    return null;
  }

  const filePaths = (await fs.readdir(blockDir, {
    recursive: true,
    withFileTypes: true,
  }))
    .filter(
      (entry) =>
        entry.isFile() &&
        /\.(?:css|ts|tsx)$/.test(entry.name),
    )
    .map((entry) => path.join(entry.parentPath, entry.name))
    .sort();

  const files = await Promise.all(
    filePaths.map(async (filePath) => {
      const target = path
        .relative(blockDir, filePath)
        .split(path.sep)
        .join("/");
      const topLevelDir = target.split("/")[0];
      const type =
        topLevelDir === "app"
          ? ("registry:page" as const)
          : topLevelDir === "lib"
            ? ("registry:lib" as const)
            : topLevelDir === "hooks"
              ? ("registry:hook" as const)
              : ("registry:component" as const);

      return {
        path: path.relative(process.cwd(), filePath),
        type,
        target,
        content: await getFileContent({ path: filePath }),
      };
    }),
  );

  const detected = getDependencies(files.map((file) => file.content));
  const bundledNames = new Set(
    files.flatMap((file) => [
      path.basename(file.path),
      path.basename(file.path, path.extname(file.path)),
    ]),
  );
  const dependencies = Array.from(
    new Set([...detected.dependencies, ...(manifest.dependencies ?? [])]),
  ).sort();
  const registryDependencies = Array.from(
    new Set([
      ...detected.registryDependencies.filter(
        (dependency) => !bundledNames.has(dependency),
      ),
      ...(manifest.registryDependencies ?? []),
    ]),
  ).sort();

  return {
    name,
    type: "registry:block",
    ...(manifest.title && { title: manifest.title }),
    ...(manifest.description && { description: manifest.description }),
    ...(manifest.categories?.length && { categories: manifest.categories }),
    ...(manifest.docs && { docs: manifest.docs }),
    ...(dependencies.length > 0 && { dependencies }),
    ...(registryDependencies.length > 0 && { registryDependencies }),
    files,
  } as RegistryItem;
}

/**
 * SaaS blocks are single files in `registry/default/saas/blocks` that use
 * only Honest UI components, so each installs on its own to `components/saas/`.
 */
async function getSaasItem(name: string) {
  const block = getSaasBlock(name);
  if (!block) return null;

  const filePath = path.join(process.cwd(), "registry", "default", "saas", "blocks", `${name}.tsx`);
  // Product components install to components/ui/<name>/, like their docs say.
  const content = (await getFileContent({ path: filePath }))
    .replaceAll("@/registry/default/saas/blocks/", "@/components/saas/")
    .replaceAll("@/registry/default/product/", "@/components/ui/");
  const detected = getDependencies([content]);

  return {
    name,
    type: "registry:block",
    title: block.title,
    description: block.description,
    categories: ["saas", block.category],
    ...(detected.dependencies.length > 0 && { dependencies: detected.dependencies }),
    ...(detected.registryDependencies.length > 0 && {
      registryDependencies: [...detected.registryDependencies].sort(),
    }),
    files: [
      {
        path: path.relative(process.cwd(), filePath),
        type: "registry:block" as const,
        target: `components/saas/${name}.tsx`,
        content,
      },
    ],
  } as RegistryItem;
}

const MARKETING_ROOT = path.join(process.cwd(), "registry", "default", "marketing");

/** The site serves the example images, so copied blocks render before edits. */
const MARKETING_IMAGE_ORIGIN = "https://www.honestui.com";

/** Which shared item owns a file in `foundation/` or `scenes/`. */
function getMarketingOwner(directory: string, fileName: string) {
  const items = Object.entries(MARKETING_SHARED_ITEMS).filter(
    ([, item]) => item.directory === directory,
  );
  const owner =
    items.find(([, item]) => item.files?.includes(fileName)) ??
    items.find(([, item]) => !item.files);

  return owner?.[0];
}

/**
 * Marketing blocks are single files in `registry/default/marketing/blocks`.
 * Their shared pieces are grouped into a few items, so every block installs
 * one copy of the foundation to `components/marketing/`.
 */
async function getMarketingItem(name: string) {
  const block = getMarketingBlock(name);
  const shared = Object.hasOwn(MARKETING_SHARED_ITEMS, name)
    ? MARKETING_SHARED_ITEMS[name]
    : undefined;
  if (!block && !shared) return null;

  const relativePaths = block
    ? [`blocks/${name}.tsx`]
    : (await fs.readdir(path.join(MARKETING_ROOT, shared!.directory)))
        .filter(
          (fileName) =>
            /\.(?:css|ts|tsx)$/.test(fileName) &&
            getMarketingOwner(shared!.directory, fileName) === name,
        )
        .sort()
        .map((fileName) => `${shared!.directory}/${fileName}`);

  const files = await Promise.all(
    relativePaths.map(async (relativePath) => {
      const filePath = path.join(MARKETING_ROOT, relativePath);
      const content = (await getFileContent({ path: filePath }))
        .replaceAll("@/registry/default/marketing/blocks/", "@/components/marketing/")
        .replaceAll("@/registry/default/marketing/", "@/components/marketing/");

      return {
        path: path.relative(process.cwd(), filePath),
        type: "registry:component" as const,
        target: `components/marketing/${relativePath.replace(/^blocks\//, "")}`,
        content,
      };
    }),
  );

  const registryDependencies = new Set<string>();
  const sources = files.map((file) => {
    const directory = path.dirname(file.path);
    // Shared pieces resolve to the item that owns them, not to a file name.
    return (file.content ?? "").replace(
      /(["'])(?:@\/components\/marketing\/(foundation|scenes)\/|\.\/)([\w.-]+)\1/g,
      (_match, _quote, folder: string | undefined, fileName: string) => {
        const sharedDirectory = folder ?? path.basename(directory);
        const owner = getMarketingOwner(
          sharedDirectory,
          path.extname(fileName) ? fileName : `${fileName}.tsx`,
        );
        if (owner && owner !== name) registryDependencies.add(owner);
        return '"react"';
      },
    );
  });

  const detected = getDependencies(sources);
  for (const dependency of detected.registryDependencies) {
    registryDependencies.add(dependency);
  }

  return {
    name,
    type: block ? "registry:block" : "registry:component",
    title: block?.title ?? shared!.title,
    description: block?.description ?? shared!.description,
    ...(block && { categories: ["marketing", block.category] }),
    ...(detected.dependencies.length > 0 && { dependencies: detected.dependencies }),
    ...(registryDependencies.size > 0 && {
      registryDependencies: Array.from(registryDependencies).sort(),
    }),
    files,
  } as RegistryItem;
}

async function getProductItemFiles(registryFilePath: string) {
  const itemName = path.basename(path.dirname(registryFilePath));
  const directory = path.dirname(registryFilePath);

  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile() && /\.(?:ts|tsx)$/.test(entry.name))
    .map((entry) => entry.name)
    .sort();

  // Keep the entry file first so docs render the main component source.
  const entryFileName = `${itemName}.tsx`;
  if (files.includes(entryFileName)) {
    files.splice(files.indexOf(entryFileName), 1);
    files.unshift(entryFileName);
  }

  return files.map((fileName) => ({
    path: path.join(directory, fileName),
    type: "registry:component" as const,
    target: `components/ui/${itemName}/${fileName}`,
  }));
}

async function getShaderFiles(registryFilePath: string) {
  const itemName = path.basename(
    registryFilePath,
    path.extname(registryFilePath),
  );
  const componentFile = {
    path: registryFilePath,
    type: "registry:component" as const,
    target: `components/shaders/${path.basename(registryFilePath)}`,
  };
  const cssPath = path.join(
    path.dirname(registryFilePath),
    "css",
    `${itemName}.css`,
  );

  try {
    await fs.access(cssPath);
  } catch {
    return [componentFile];
  }

  return [
    componentFile,
    {
      path: cssPath,
      type: "registry:component" as const,
      target: `components/shaders/css/${itemName}.css`,
    },
  ];
}

function getDependencies(sources: string[]) {
  const dependencies = new Set<string>();
  const registryDependencies = new Set<string>();
  // Scan each module independently. Examples and comments can contain prose
  // such as `from "Compare plans"` that is not an import.
  const imports = sources.flatMap(
    (source) => ts.preProcessFile(source, true, true).importedFiles,
  );

  for (const { fileName: specifier } of imports) {
    if (
      specifier.startsWith("@/registry/default/ui/") ||
      specifier.startsWith("@/registry/default/animated/") ||
      specifier.startsWith("@/components/ui/") ||
      specifier.startsWith("@/components/") ||
      (specifier.startsWith("@/lib/") && specifier !== "@/lib/utils") ||
      specifier.startsWith("@/hooks/")
    ) {
      registryDependencies.add(path.basename(specifier));
      continue;
    }

    // A product component importing a sibling product folder, such as
    // "../filter-bar/filter-bar-types", depends on that whole item.
    const siblingItem = specifier.match(/^\.\.\/([a-z0-9-]+)\/[^/]+$/);
    if (siblingItem) {
      registryDependencies.add(siblingItem[1]);
      continue;
    }

    if (specifier.startsWith(".")) {
      registryDependencies.add(path.basename(specifier));
      continue;
    }

    if (
      specifier.startsWith("@/") ||
      // Installing react-dom@latest can break the host's matched React pair.
      specifier === "react-dom" ||
      specifier.startsWith("react-dom/") ||
      specifier === "react" ||
      specifier.startsWith("react/") ||
      specifier === "next" ||
      specifier.startsWith("next/")
    ) {
      continue;
    }

    const dependency = getPackageName(specifier);
    if (dependency === "culori") dependencies.add("@types/culori");
    // Table v9 removed useReactTable and getCoreRowModel.
    dependencies.add(
      dependency === "@tanstack/react-table"
        ? `${dependency}@${site.dependencies[dependency]}`
        : dependency,
    );
  }

  return {
    dependencies: Array.from(dependencies).sort(),
    registryDependencies: Array.from(registryDependencies).sort(),
  };
}

function getPackageName(specifier: string) {
  if (specifier.startsWith("@")) {
    return specifier.split("/").slice(0, 2).join("/");
  }

  return specifier.split("/")[0];
}

async function getFileContent(file: { path: string; type?: string }) {
  // Resolve TypeScript path aliases (@/) to actual filesystem paths
  const resolvedPath = file.path.replace(/^@\//, path.join(process.cwd(), "src") + "/");
  const raw = await fs.readFile(resolvedPath, "utf-8");

  if (path.extname(file.path) === ".css") {
    return raw;
  }

  let code = fixImport(raw);
  // The two block collections also share portraits and art in the public directory.
  if (/[/\\]registry[/\\]default[/\\](marketing|saas|blocks)[/\\]/.test(file.path)) {
    code = code.replaceAll('"/marketing/', `"${MARKETING_IMAGE_ORIGIN}/marketing/`);
  }

  return code;
}

function getFileTarget(file: { path: string; type?: string; target?: string }) {
  let target = file.target;

  if (!target || target === "") {
    const fileName = file.path.split("/").pop();
    if (
      file.type === "registry:block" ||
      file.type === "registry:component" ||
      file.type === "registry:example"
    ) {
      target = `components/${fileName}`;
    }

    if (file.type === "registry:ui") {
      target = `components/ui/${fileName}`;
    }

    if (file.type === "registry:hook") {
      target = `hooks/${fileName}`;
    }

    if (file.type === "registry:lib") {
      target = `lib/${fileName}`;
    }
  }

  return target ?? "";
}

function fixFilePaths(
  files: Array<{
    path: string;
    type?: string;
    target?: string;
    content?: string;
  }>,
) {
  if (!files) {
    return [];
  }

  // Resolve all paths relative to the first file's directory.
  const firstFilePath = files[0]?.path;
  if (!firstFilePath) {
    return [];
  }
  const firstFilePathDir = path.dirname(firstFilePath);

  return files.map((file) => {
    return {
      ...file,
      path: path.relative(firstFilePathDir, file.path),
      target: getFileTarget(file),
    };
  });
}

export function fixImport(content: string) {
  const regex =
    /@\/(.+?)\/((?:.*?\/)?(?:components|ui|hooks|lib|charts|animated|shaders))\/([\w-]+)/g;

  const replacement = (match: string, _path: string, type: string, component: string) => {
    if (type.endsWith("components")) {
      return `@/components/${component}`;
    }
    if (type.endsWith("ui")) {
      return `@/components/ui/${component}`;
    }
    if (type.endsWith("hooks")) {
      return `@/hooks/${component}`;
    }
    if (type.endsWith("lib")) {
      return `@/lib/${component}`;
    }
    if (type.endsWith("charts")) {
      return "honestui/charts";
    }
    if (type.endsWith("animated")) {
      return `@/components/animated/${component}`;
    }
    if (type.endsWith("shaders")) {
      return `@/components/shaders/${component}`;
    }

    return match;
  };

  return content
    .replace(regex, replacement)
    .replaceAll("@/lib/hooks/", "@/hooks/")
    // Product items install into `components/ui/<item>/`, so their imports are
    // rewritten after the general alias pass (which does not handle nested dirs).
    .replaceAll("@/registry/default/product/", "@/components/ui/");
}

type FileTree = {
  name: string;
  path?: string;
  children?: FileTree[];
};

export function createFileTreeForRegistryItemFiles(
  files: Array<{ path: string; target?: string }>,
) {
  const root: FileTree[] = [];

  for (const file of files) {
    const path = file.target ?? file.path;
    const parts = path.split("/");
    let currentLevel = root;

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isFile = i === parts.length - 1;
      const existingNode = currentLevel.find((node) => node.name === part);

      if (existingNode) {
        if (isFile) {
          // Update existing file node with full path
          existingNode.path = path;
        } else if (existingNode.children) {
          // Move to next level in the tree
          currentLevel = existingNode.children;
        }
      } else if (part) {
        const newNode: FileTree = isFile ? { name: part, path } : { children: [], name: part };

        currentLevel.push(newNode);

        if (!isFile && newNode.children) {
          currentLevel = newNode.children;
        }
      }
    }
  }

  return root;
}
