import { getCollections } from "@/components/landing/sources";
import { SITE_DESCRIPTION } from "@/globals/constants/site";
import { getPublishedComparisons } from "@/lib/comparisons";
import { HONEST_UI_EXAMPLES } from "@/lib/examples";
import { HOME_FAQ } from "@/lib/home-faq";
import { processMdxForLLMs } from "@/lib/llm";
import { absoluteUrl } from "@/lib/utils";
import { source } from "@/lib/source";

const START_HERE_DOCS = new Set([
  "/docs",
  "/docs/get-started",
  "/docs/component-guide",
  "/docs/examples",
  "/docs/styling",
  "/docs/accessibility",
  "/docs/contributing",
  "/docs/developers",
]);

function getMarkdownUrl(pageUrl: string) {
  return pageUrl === "/docs" ? "/docs.md" : `${pageUrl}.md`;
}

function getPageSummary(page: ReturnType<typeof source.getPages>[number]) {
  return {
    title: page.data.title,
    description: page.data.description,
    url: page.url,
    markdownUrl: getMarkdownUrl(page.url),
  };
}

// Absolute URLs on purpose: agents read llms.txt detached from the site, so a
// relative link gives them nothing to resolve against.
function renderLinks(pages: ReturnType<typeof source.getPages>) {
  return pages
    .map((page) => {
      const summary = getPageSummary(page);
      const description = summary.description ? ` - ${summary.description}` : "";
      return `- [${summary.title}](${absoluteUrl(summary.markdownUrl)})${description}`;
    })
    .join("\n");
}

function renderComparisons() {
  return getPublishedComparisons()
    .map((page) => `- [${page.data.title}](${absoluteUrl(page.url)}) - ${page.data.description}`)
    .join("\n");
}

export function getAgentDocPages() {
  return source.getPages();
}

export async function generateHomeMarkdown() {
  const collections = await getCollections();

  return `# Honest UI: Open-source React component library

> ${SITE_DESCRIPTION}

Good interfaces. Honest code. One command copies a component's source into your project, so you can change anything. Charts, icons, logos, vectors, and shaders are imported from one npm package, \`honestui\`. Honest UI is free and open source under the MIT license.

## Install

\`\`\`bash
npx honestui@latest init
npx honestui@latest add button
\`\`\`

Requires React 19, Tailwind CSS v4, and Node.js 20.18.1 or later.

## Start here

- [Get started](${absoluteUrl("/docs/get-started.md")}): choose the installation path that matches the feature you need.
- [Component guide](${absoluteUrl("/docs/component-guide.md")}): browse copied React components you can adapt.
- [Full documentation index](${absoluteUrl("/llms.txt")}): find every agent-readable documentation page.

## Collections

${collections
  .map(({ name, count, description, href }) => `- [${name}](${absoluteUrl(`${href}.md`)}) (${count}): ${description}`)
  .join("\n")}
- [Examples](${absoluteUrl("/docs/examples.md")}): ${HONEST_UI_EXAMPLES.length} complete apps built with Honest UI.

${(() => {
  const comparisons = renderComparisons();
  return comparisons ? `## How Honest UI compares\n\n${comparisons}\n\n` : "";
})()}## Questions

${HOME_FAQ.map(({ question, answer }) => `### ${question}\n\n${answer}`).join("\n\n")}

## Machine-readable resources

- [Developer Resources](${absoluteUrl("/docs/developers.md")})
- [Developer resource index](${absoluteUrl("/developers")})
- [REST API v1](${absoluteUrl("/api/v1")})
- [OpenAPI specification](${absoluteUrl("/openapi.json")})
- [MCP Streamable HTTP server](${absoluteUrl("/mcp")})
- [MCP Server Card (SEP-2127)](${absoluteUrl("/mcp/server-card")})
- [AI Catalog of Honest UI MCP servers](${absoluteUrl("/.well-known/ai-catalog.json")})
- [Full documentation snapshot](${absoluteUrl("/llms-full.txt")})
- [Agent skill](${absoluteUrl("/skill.md")})
- [XML sitemap](${absoluteUrl("/sitemap.xml")})
`;
}

export function generateLlmsTxt() {
  const pages = getAgentDocPages();
  const startHere = pages.filter((page) => START_HERE_DOCS.has(page.url));
  const components = pages.filter((page) => page.url.startsWith("/docs/components/"));
  const charts = pages.filter(
    (page) =>
      page.url === "/docs/charts" ||
      page.url === "/docs/charts/chart-config" ||
      page.url.startsWith("/docs/charts/"),
  );
  const icons = pages.filter((page) => page.url.startsWith("/docs/icons"));
  const animated = pages.filter((page) => page.url.startsWith("/docs/animated"));
  const marketing = pages.filter((page) => page.url.startsWith("/docs/marketing"));
  const saas = pages.filter((page) => page.url.startsWith("/docs/saas"));
  const shaders = pages.filter((page) => page.url.startsWith("/docs/shaders"));
  const ai = pages.filter((page) => page.url.startsWith("/docs/ai"));
  const product = pages.filter((page) => page.url.startsWith("/docs/product"));
  const comparisons = renderComparisons();

  return `# Honest UI Documentation

> Honest UI provides copied React components and package-based charts, icons, logos, vectors, and shaders. The documentation explains what you own, what remains a dependency, and what your application still needs to verify.

## Developer Resources
- [Developer resource index](${absoluteUrl("/developers")}) - Choose the Honest UI CLI, npm package, REST API, OpenAPI specification, or agent documentation.
- [Developer guide, authentication, and REST API policy](${absoluteUrl("/docs/developers.md")}) - Confirm the public API's access model, integrate with its resources, parse errors, and plan for version changes.
- [REST API v1](${absoluteUrl("/api/v1")}) - Discover current public API resources.
- [OpenAPI 3.1 specification](${absoluteUrl("/openapi.json")}) - Read the machine-readable HTTP contract.
- [MCP Streamable HTTP server](${absoluteUrl("/mcp")}) - Discover exact registry names and retrieve component source with typed, read-only tools.
- [MCP Server Card (SEP-2127)](${absoluteUrl("/mcp/server-card")}) - Auto-configure an MCP client from the published connection metadata.
- [AI Catalog](${absoluteUrl("/.well-known/ai-catalog.json")}) - Discover Honest UI MCP servers at the domain level.
- [Official honestui package](https://www.npmjs.com/package/honestui) - Run the published CLI or import package-backed collections.

## When to use Honest UI
- Use the Honest UI CLI when a React project needs editable UI or animated component source under its own version control.
- Use the \`honestui\` package when a project needs maintained charts, icons, logos, vectors, or shaders.
- Use the REST API or OpenAPI document when software needs to discover registry items or initialization presets without running the CLI.
- Use the MCP server when an agent can call tools directly and needs to list exact registry names or retrieve component source.
- Use the Markdown guides and Honest UI skill when an agent needs installation, customization, accessibility, fallback, or verification guidance.

## How to use Honest UI
1. Read the getting-started guide before choosing a delivery model.
2. Run \`npx honestui@latest init\` for copied components, or install \`honestui\` for a package-backed collection.
3. Inspect a CLI change with \`--dry-run\` before writing files when the project already contains related configuration.
4. Verify the final application behavior, accessibility, styling, fallbacks, and tests; copied source does not transfer those product decisions back to Honest UI.

For MCP clients, connect to \`${absoluteUrl("/mcp")}\` over Streamable HTTP. Call \`list_registry_items\` first when the name is unknown, then call \`get_registry_item\` with an exact returned name. Both tools are public, read-only, and idempotent; no credential is required.

## Start Here
${renderLinks(startHere)}

## Components
${renderLinks(components)}

## Charts
${renderLinks(charts)}

## Icons
${renderLinks(icons)}

## Animated Components
${renderLinks(animated)}

## Marketing Blocks
${renderLinks(marketing)}

## SaaS Blocks
${renderLinks(saas)}

## Shaders
${renderLinks(shaders)}

## AI Components
${renderLinks(ai)}

## Product Components
${renderLinks(product)}
${comparisons ? `\n## Comparisons\n${comparisons}\n` : ""}
## Agent Resources
- [Developer Resources](${absoluteUrl("/docs/developers.md")})
- [OpenAPI specification](${absoluteUrl("/openapi.json")})
- [MCP Streamable HTTP server](${absoluteUrl("/mcp")})
- [MCP Server Card (SEP-2127)](${absoluteUrl("/mcp/server-card")})
- [AI Catalog](${absoluteUrl("/.well-known/ai-catalog.json")})
- [Agent Skills discovery index](${absoluteUrl("/.well-known/agent-skills/index.json")})
- [Full documentation snapshot](${absoluteUrl("/llms-full.txt")})
- [Agent skill](${absoluteUrl("/skill.md")})
`;
}

export async function generateLlmsFullTxt() {
  const pages = getAgentDocPages();
  const sections = await Promise.all(
    pages.map(async (page) => {
      const processed = await page.data.getText("processed");
      const content = processMdxForLLMs(processed).trim();
      const summary = getPageSummary(page);
      const description = summary.description ? `\n\n> ${summary.description}` : "";

      return `## ${summary.title}${description}

Source: ${absoluteUrl(summary.url)}
Markdown: ${absoluteUrl(summary.markdownUrl)}

${content}`;
    }),
  );

  return `# Honest UI Full Documentation

> Full Markdown snapshot generated from the same MDX source as the Honest UI documentation site.

${sections.join("\n\n---\n\n")}
`;
}

export function generateSkillMd() {
  return `---
name: honest-ui
description: Add and customize Honest UI components, charts, icons, assets, and shaders in React projects.
license: MIT
compatibility: Requires a React or Next.js project with Tailwind CSS.
metadata:
  source: ${absoluteUrl("/llms.txt")}
---

# Honest UI

## When to use this skill

Use this skill when a task involves Honest UI in a React project, specifically when the user wants to:

- Install Honest UI and choose between copied component source and package-backed collections.
- Add a specific component, chart, icon, logo, vector, animated component, or shader to a page or route.
- Customize or restyle an installed component while keeping its accessibility behavior.
- Debug an installed Honest UI component that renders incorrectly or fails verification.
- Decide whether the CLI, the npm package, the REST API, or the MCP server is the right integration surface for a task.

Do not use this skill as generic React styling guidance; it documents Honest UI's own components, tokens, and delivery models.

## Workflow

1. Read \`/llms.txt\` to find the relevant documentation page.
2. Read \`/docs/get-started.md\` before choosing an installation path.
3. Copy UI and animated component source with the Honest UI CLI.
4. Install the \`honestui\` package for charts, icons, logos, vectors, or shaders.
5. Follow the relevant accessibility, styling, fallback, and verification guidance before presenting the work as production-ready.

To call Honest UI from code instead of installing it, start at \`https://www.honestui.com/api/v1\` (REST) or \`https://www.honestui.com/mcp\` (MCP over Streamable HTTP). Both are public and read-only; no credential is required.

## Constraints

- Do not describe every Honest UI feature as copied source. Charts, icons, logos, vectors, and shaders remain package dependencies.
- Do not describe a component as accessible without verifying its final content, composition, styling, and behavior in the application.
- Preserve the project's existing React and Tailwind CSS setup unless the user explicitly asks to change it.
- Treat Apache ECharts as the underlying chart dependency.
- Import each package-backed feature from its documented entry point.
- Keep reduced-motion behavior and non-WebGL fallbacks when using animated components or shaders.
`;
}

export function getAgentSkillsIndex() {
  return {
    $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
    skills: [
      {
        name: "honest-ui",
        type: "skill-md",
        description:
          "Add and customize Honest UI components, charts, icons, assets, and shaders in React projects.",
        url: "/.well-known/agent-skills/honest-ui/SKILL.md",
      },
    ],
  };
}
