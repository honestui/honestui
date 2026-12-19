import { readFile } from "node:fs/promises";
import path from "node:path";
import { exampleId, HONEST_UI_EXAMPLES } from "@/lib/examples";
import type { FrameworkApi, FrameworkEmbed } from "@/lib/docs-frameworks";
import references from "@/package/honestui/html/generated/components.json";
import api from "@/package/honestui/html/api/elements.json";
import chartExamples from "@/lib/docs-chart-examples.json";
import { shaderExamples } from "@/lib/docs-shader-examples";

export type FrameworkDoc = {
  kind: "example";
  catalogTypes?: string[];
  needsSetup?: boolean;
  guide?: true;
  api?: FrameworkApi[];
  styles?: { part: string; attribute: string; values: string[]; default: string }[];
  description?: string;
  markup?: string;
  module?: string | string[];
  embed?: FrameworkEmbed;
  preview?: boolean;
  attributes?: string[];
  parts?: string[];
  notes?: string;
  behavior?: string;
  behaviorTypeScript?: string;
};

export type FrameworkDemoData = {
  markup: string;
  code?: string;
  embed?: FrameworkDoc["embed"];
  interactive?: boolean;
  modules?: string[];
  behavior?: { name: string; source: string; typescript?: string };
};

async function readDemos() {
  const file = path.join(process.cwd(), "public/_hui-docs/examples.json");
  try {
    return JSON.parse(await readFile(file, "utf8")) as Record<string, FrameworkDemoData>;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return {};
  }
}

let cachedDemos: ReturnType<typeof readDemos> | undefined;

function loadDemos() {
  return process.env.NODE_ENV === "development" ? readDemos() : (cachedDemos ??= readDemos());
}

export async function getFrameworkDemos(content: string) {
  const index = await loadDemos();
  const names = [...content.matchAll(/<(Component|Block)Preview\b[\s\S]*?\bname="([a-z0-9-]+)"/g)]
    .map(([, kind, name]) => kind === "Block" ? `block/${name}` : name);
  if (content.includes("<ExamplesGrid")) names.push(...HONEST_UI_EXAMPLES.map(item => `screen/${exampleId(item)}`));
  return Object.fromEntries(names.flatMap(name => Object.hasOwn(index, name) ? [[name, index[name]]] : []));
}

const defaultExample = '<button class="hui-button" type="button" data-variant="outline">Save changes</button>';
// The same for every framework.
const sharedPages = new Set(["changelog", "contributing", "developers", "figma"]);
// One guide whose text and code follow the framework.
/** The first component a reader adds. It needs the stylesheet and the script. */
const startTabs = `<hui-tabs class="hui-tabs" value="account">
  <div class="hui-tabs-list" aria-label="Settings">
    <button class="hui-tabs-trigger" type="button" data-value="account">Account</button>
    <button class="hui-tabs-trigger" type="button" data-value="security">Security</button>
  </div>
  <div class="hui-tabs-content" data-value="account">Change your name and email.</div>
  <div class="hui-tabs-content" data-value="security" hidden>Change your password.</div>
</hui-tabs>`;
const sharedGuides = new Set(["accessibility", "component-guide", "theme"]);
const elementAliases: Record<string, string> = { resizable: "resizable-panel-group", toast: "toast-viewport" };

/** An entry has an API file, or lists its attributes and an example. */
const elements: { tag: string; module: string; api?: string; attributes?: string[]; example?: string }[] = api.elements;

async function readApi(file: string) {
  const source = await readFile(path.join(process.cwd(), "package/honestui/html/api", file), "utf8");
  return JSON.parse(source) as FrameworkApi & { example?: string };
}

/** The elements a page documents: its own first, then the others in the same module. */
async function pageApi(slug: string) {
  const tag = `hui-${elementAliases[slug] ?? slug}`;
  const own = elements.find((entry) => entry.tag === tag);
  const moduleName = own?.module ?? slug;
  const entries = elements.filter((entry) => entry.module === moduleName || entry.module === `${slug}-submenu`)
    .sort((a, b) => Number(b.tag === tag) - Number(a.tag === tag));
  return Promise.all(entries.map(async (entry) => entry.api ? readApi(entry.api) : {
    tag: entry.tag,
    attributes: entry.attributes?.map((name) => ({ name })),
  }));
}

/** Attributes that change how a part looks, from the generated stylesheet model. */
function pageStyles(slug: string) {
  const component = references.components.find((item) => item.name === slug);
  return component?.axes
    .filter((axis) => axis.modifier && axis.values.every((value) => typeof value === "string" && value))
    .map((axis) => ({ part: axis.on, attribute: axis.attr, values: axis.values.map(String), default: String(axis.values[0]) }));
}
const componentExamples: Record<string, string> = {
  pagination: `<nav class="hui-pagination" aria-label="Pagination">
  <ul class="hui-pagination-content">
    <li class="hui-pagination-item">
      <a class="hui-pagination-previous" href="?page=1" aria-label="Go to previous page">
        <svg class="hui-pagination-previous-icon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
        <span class="hui-pagination-link-label">Previous</span>
      </a>
    </li>
    <li class="hui-pagination-item"><a class="hui-pagination-link" href="?page=1">1</a></li>
    <li class="hui-pagination-item"><a class="hui-pagination-link" href="?page=2" aria-current="page">2</a></li>
    <li class="hui-pagination-item"><a class="hui-pagination-link" href="?page=3">3</a></li>
    <li class="hui-pagination-item">
      <a class="hui-pagination-next" href="?page=3" aria-label="Go to next page">
        <span class="hui-pagination-link-label">Next</span>
        <svg class="hui-pagination-next-icon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
      </a>
    </li>
  </ul>
</nav>`,
  table: `<div class="hui-table-container">
  <table class="hui-table">
    <caption class="hui-table-caption">Invoices due this month</caption>
    <thead class="hui-table-header">
      <tr class="hui-table-row">
        <th class="hui-table-head" scope="col">Invoice</th>
        <th class="hui-table-head" scope="col" style="text-align: end">Amount</th>
      </tr>
    </thead>
    <tbody class="hui-table-body">
      <tr class="hui-table-row">
        <td class="hui-table-cell">INV-1042</td>
        <td class="hui-table-cell" style="text-align: end; font-variant-numeric: tabular-nums">$240.00</td>
      </tr>
    </tbody>
  </table>
</div>`,
  button: defaultExample,
  alert: `<div class="hui-alert" role="alert" data-variant="warning">
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3M12 9v4M12 17h.01" />
  </svg>
  <div class="hui-alert-title">Payment method expires soon</div>
  <div class="hui-alert-description">Update the card on file before June 14 to keep automations running.</div>
  <div class="hui-alert-action">
    <button class="hui-button" type="button" data-variant="outline" data-size="sm">Update card</button>
  </div>
</div>`,
  "aspect-ratio": `<div class="hui-aspect-ratio" style="aspect-ratio: 16 / 9">
  <img src="/photos/valley.jpg" alt="Snowy mountains above a valley">
</div>`,
  badge: '<span class="hui-badge" data-variant="success">Live</span>',
  breadcrumb: `<nav class="hui-breadcrumb" aria-label="Breadcrumb">
  <ol class="hui-breadcrumb-list">
    <li class="hui-breadcrumb-item"><a class="hui-breadcrumb-link" href="/handbook">Handbook</a></li>
    <li class="hui-breadcrumb-separator" aria-hidden="true">/</li>
    <li class="hui-breadcrumb-item"><a class="hui-breadcrumb-link" href="/handbook/guides">Guides</a></li>
    <li class="hui-breadcrumb-separator" aria-hidden="true">/</li>
    <li class="hui-breadcrumb-item"><span class="hui-breadcrumb-page" aria-current="page">Installation</span></li>
  </ol>
</nav>`,
  card: `<div class="hui-card">
  <div class="hui-card-header">
    <h2 class="hui-card-title">Storage</h2>
    <div class="hui-card-description">8.4 GB of 20 GB used</div>
    <div class="hui-card-action">
      <button class="hui-button" type="button" data-variant="outline" data-size="sm">Manage</button>
    </div>
  </div>
  <div class="hui-card-content">Videos take up the most space.</div>
  <div class="hui-card-footer">
    <button class="hui-button" type="button">Add storage</button>
  </div>
</div>`,
  density: `<div data-density="compact" style="display: flex; gap: var(--hui-density-gap)">
  <span class="hui-input-control">
    <input class="hui-input" type="search" aria-label="Search invoices" placeholder="Search invoices">
  </span>
  <button class="hui-button" type="button" data-variant="secondary">Export</button>
</div>`,
  empty: `<div class="hui-empty">
  <div class="hui-empty-header">
    <h2 class="hui-empty-title">No projects yet</h2>
    <p class="hui-empty-description">Create a project to organize your work.</p>
  </div>
  <div class="hui-empty-content">
    <button class="hui-button" type="button">Create project</button>
  </div>
</div>`,
  frame: `<div class="hui-frame">
  <header class="hui-frame-panel-header">
    <h3 class="hui-frame-panel-title">Shared files</h3>
    <div class="hui-frame-panel-description">Anyone with the link can view these.</div>
  </header>
  <div class="hui-frame-panel">Brand guidelines.pdf</div>
  <footer class="hui-frame-panel-footer">Updated March 4, 2026</footer>
</div>`,
  group: `<div class="hui-group" role="group" aria-label="Photos">
  <button class="hui-button hui-group-item" type="button" data-variant="ghost">Previous</button>
  <div class="hui-group-separator" role="separator" aria-orientation="vertical" data-orientation="vertical"></div>
  <button class="hui-button hui-group-item" type="button" data-variant="ghost">Next</button>
</div>`,
  separator: `<p>Profile</p>
<div class="hui-separator" role="separator" data-orientation="horizontal" style="margin-block: 16px"></div>
<p>Security</p>`,
  skeleton: `<div aria-busy="true">
  <p role="status">Loading profile</p>
  <div aria-hidden="true">
    <div class="hui-skeleton" style="width: 40px; height: 40px; border-radius: 50%"></div>
    <div class="hui-skeleton" style="width: 160px; height: 16px; margin-top: 12px"></div>
  </div>
</div>`,
  spinner: `<span class="hui-spinner" role="status">
  <svg class="hui-spinner-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
  <span class="hui-spinner-label">Loading invoices</span>
</span>`,
  form: `<form action="/profile" method="post">
  <hui-field class="hui-field" name="email">
    <label class="hui-field-label" for="profile-email">Email</label>
    <span class="hui-field-control-wrapper">
      <input class="hui-field-control" type="email" name="email" id="profile-email" required>
    </span>
    <div class="hui-field-error" hidden>Use the format name@example.com.</div>
  </hui-field>
  <button class="hui-button" type="submit">Save changes</button>
</form>`,
  input: `<label class="hui-label" for="email">Email address</label>
<span class="hui-input-control">
  <input class="hui-input" type="email" id="email" name="email" autocomplete="email">
</span>`,
  label: `<label class="hui-label" for="email">Email</label>
<span class="hui-input-control">
  <input class="hui-input" type="email" id="email" name="email">
</span>`,
  textarea: `<label class="hui-label" for="release-notes">Release notes</label>
<textarea class="hui-textarea" id="release-notes" name="notes" rows="4"></textarea>`,
  "native-select": `<label class="hui-label" for="status">Status</label>
<span class="hui-native-select-wrapper">
  <select class="hui-native-select" id="status" name="status">
    <option class="hui-native-select-option" value="todo">To do</option>
    <option class="hui-native-select-option" value="done">Done</option>
  </select>
  <svg class="hui-native-select-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
    <path d="m6 9 6 6 6-6"></path>
  </svg>
</span>`,
  fieldset: `<fieldset class="hui-fieldset">
  <legend class="hui-fieldset-legend">Billing address</legend>
  <hui-field class="hui-field">
    <label class="hui-field-label" for="street">Street</label>
    <span class="hui-field-control-wrapper">
      <input class="hui-field-control" id="street" name="street" autocomplete="billing street-address">
    </span>
  </hui-field>
  <hui-field class="hui-field">
    <label class="hui-field-label" for="city">City</label>
    <span class="hui-field-control-wrapper">
      <input class="hui-field-control" id="city" name="city" autocomplete="billing address-level2">
    </span>
  </hui-field>
</fieldset>`,
};
const componentNotes: Record<string, string> = {

  select: "Put a native select inside the custom element to keep a working form control before the script loads.",
};

function chartDoc(page: string): FrameworkDoc {
  const markup = (chartExamples as Record<string, string>)[page] ?? chartExamples.index;
  return {
    kind: "example",
    embed: "charts",
    guide: true,
    markup,
    notes: "The script loads a chart type the first time a page uses it. Put data and settings in the JSON. To change the chart later, or to pass a function, set the `options` property to a new object.",
  };
}

function catalogMarkup(type: string, props: object) {
  return `<hui-catalog type="${type}">\n  <script type="application/json">\n${JSON.stringify(props, null, 2).replace(/^/gm, "    ")}\n  </script>\n</hui-catalog>`;
}

const actionSwap = catalogMarkup("animated/action-swap#ActionSwapButton", {
  items: [{ id: "on", label: "Following" }, { id: "off", label: "Follow" }], animation: "cascade",
});
const markdown = catalogMarkup("ai/markdown#Markdown", { children: "**Hello** from Honest UI" });
const catalogSamples: Record<string, string> = {
  animated: actionSwap, "action-swap": actionSwap, ai: markdown, markdown,
  intelligent: catalogMarkup("generative/reply", {
    content: [
      "Each bagel uses **75 g** of bread flour.",
      "```genui",
      "const [n, setN] = useState(7)",
      '<stepper label="Bagels" min={1} max={24} value={n} onChange={setN}/>',
      '<metric label="Bread flour" value={n * 75} unit="g"/>',
      "```",
    ].join("\n"),
  }),
  renderer: catalogMarkup("generative/renderer", { response: 'root = TextContent("Hello from Honest UI")' }),
  chat: catalogMarkup("generative/chat", { endpoint: "/api/chat" }),
  "data-table": catalogMarkup("product/data-table#DataTable", {
    columns: [{ accessorKey: "name", header: "Customer" }, { accessorKey: "email", header: "Email" }],
    data: [{ id: "1", name: "Ada", email: "ada@example.com" }], caption: "Customers", pagination: true,
  }),
  foundation: catalogMarkup("marketing/section#MarketingSection", {
    children: { $hui: "marketing/section#MarketingContainer", children: {
      $hui: "marketing/section-heading#SectionHeading", title: "Kept where you ask us to.",
      description: "Documents stay in the region you choose, backups included.",
    } },
  }),
};

export async function getFrameworkDoc(slugs: string[], content: string): Promise<FrameworkDoc | undefined> {
  const doc = await resolveFrameworkDoc(slugs, content);
  if (!doc?.embed) return doc;
  const tags = { charts: "chart", shaders: "shader" } as Partial<Record<FrameworkEmbed, string>>;
  const embed = await readApi(`${tags[doc.embed] ?? doc.embed}.json`);
  // Some pages cover a standard element as well as the embed.
  const standard = slugs[0] === "components" && slugs[1] ? await pageApi(slugs[1]) : [];
  return { ...doc, api: [embed, ...standard] };
}

async function resolveFrameworkDoc(slugs: string[], content: string): Promise<FrameworkDoc | undefined> {
  const [area, slug, subpage] = slugs;
  if (slug === "figma" || area && sharedPages.has(area)) return undefined;
  if (["animated", "product", "ai", "marketing", "saas", "examples"].includes(area)) {
    const installation = slug === "installation" || subpage === "installation";
    const generative = slug === "generative";
    const types = JSON.parse(await readFile(path.join(process.cwd(), "public/_hui-docs/embeds/catalog.json"), "utf8")) as string[];
    const prefix = generative ? "generative/" : area === "marketing" && slug === "foundation" ? "marketing/" : `${area}/${slug}#`;
    const catalogTypes = types.filter(type => type.startsWith(prefix));
    const demo = content.match(/<ComponentPreview\b[\s\S]*?name="([^"]+)"/)?.[1];
    const sample = generative && (!subpage || ["installation", "intelligent", "gallery"].includes(subpage)) ? "intelligent"
      : generative && subpage === "chat" ? "chat"
      : generative ? "renderer" : installation ? area : slug;
    const markup = area === "marketing" && !slug ? '<hui-catalog type="screen/recto"></hui-catalog>'
      : catalogSamples[sample] ?? (demo && `<hui-catalog type="demo/${demo}"></hui-catalog>`);
    return {
      kind: "example", guide: installation ? undefined : true, preview: installation || undefined,
      embed: "catalog", markup, catalogTypes,
      needsSetup: !content.includes("<FrameworkSetup") && !/^## Installation\s*$/im.test(content),
      description: installation ? "The catalog loads the selected component and its React runtime on demand. You can use it without installing React or Tailwind." : undefined,
      notes: "Use a demo type for the live example. For your own data, select a component type and pass its props as JSON. Assign a new object to `options` for callbacks or updates.",
    };
  }
  if (area === "html") {
    const tabs = await readApi("tabs.json");
    return { kind: "example", guide: true, module: "*", markup: startTabs, api: [{ ...tabs, model: tabs.model && { ...tabs.model, initial: "security" } }] };
  }
  if (!area || sharedGuides.has(area) || area === "components" && !slug) return { kind: "example", guide: true };
  if (area === "get-started" || area === "styling") {
    const markup = area === "get-started"
      ? '<button class="hui-button" type="button">Save profile</button>'
      : '<button class="hui-button" type="button" style="min-width: 8rem">Save profile</button>';
    return { kind: "example", guide: true, markup, module: area === "get-started" ? "*" : undefined };
  }
  if (area === "components" && slug === "kanban-list") {
    const demo = (await loadDemos())["kanban-list-board"];
    if (demo) return {
      kind: "example",
      guide: true,
      markup: demo.code ?? demo.markup,
      embed: "kanban-list",
      notes: "The board loads the shared Kanban List and its React runtime on demand. Listen for `items-change` to save the new item order and stages.",
    };
  }
  if (area === "components" && slug === "toast") {
    const demo = (await loadDemos())["toast-demo"];
    if (demo) return {
      kind: "example",
      guide: true,
      markup: demo.code ?? demo.markup,
      embed: "toast-panel",
      module: "select",
      behavior: demo.behavior?.source,
      behaviorTypeScript: demo.behavior?.typescript,
      notes: "Use `ready()` to get the toast manager. Call `add()`, `update()`, `close()`, or `promise()` after an action. Pass `variant: \"gooey\"` to use the Gooey toast.",
    };
  }
  if (area === "components" && slug === "calendar") {
    const demo = (await loadDemos())["calendar-demo"];
    if (demo) return {
      kind: "example",
      guide: true,
      markup: demo.code ?? demo.markup,
      embed: "calendar-picker",
      module: "popover",
      notes: "Set `mode` to `single`, `multiple`, or `range`. Pass local dates as `YYYY-MM-DD` strings and use `defaultSelected` for the initial value.",
    };
  }
  if (area === "components" && slug === "color-picker") {
    const demo = (await loadDemos())["color-picker-demo"];
    if (demo) return {
      kind: "example",
      guide: true,
      markup: demo.code ?? demo.markup,
      embed: "color-picker-panel",
      module: "popover",
      notes: "The panel loads the shared picker and its React runtime on demand. Listen for `color-change` to read the value, mode, and formatted colors.",
    };
  }
  if (area === "components") {
    const component = references.components.find((component) => component.name === slug);
    const element = elements.find((entry) => entry.tag === `hui-${elementAliases[slug] ?? slug}`);
    const entries = await pageApi(slug);
    const detailed = element?.api ? await readApi(element.api) : undefined;
    const markup = componentExamples[slug] ?? detailed?.example ?? element?.example ??
      (component ? (await readFile(path.join(process.cwd(), "package/honestui/html/generated/markup", `${component.name}.html`), "utf8")).split("\n\n")[0].trim() : undefined);
    if (!markup) throw new Error(`Missing framework markup for ${slug}`);
    // The example can use more elements than the page is about, such as a field.
    const modules = new Set([
      ...(element ? [element.module] : []),
      ...elements.filter(({ tag }) => new RegExp(`<${tag}[\\s>]`).test(markup)).map((entry) => entry.module),
    ].filter(Boolean));
    return {
      kind: "example",
      markup,
      guide: true,
      api: entries.length ? entries : undefined,
      styles: pageStyles(slug),
      module: modules.size ? [...modules] : undefined,
      parts: component?.parts.map(({ name }) => name),
      notes: componentNotes[slug],
    };
  }
  if (area === "charts") {
    const page = [slug, subpage].filter(Boolean).join("/");
    return chartDoc(Object.hasOwn(chartExamples, page) ? page : slug ?? "index");
  }
  if (area === "shaders") {
    const name = !slug || slug === "installation" ? "light-rays" : slug === "blinds" ? "gradient-blinds" : slug;
    if (!Object.hasOwn(shaderExamples, name)) throw new Error(`Missing shader markup for ${name}`);
    return {
      kind: "example", guide: true, markup: shaderExamples[name], embed: "shaders",
      notes: "Set options as attributes. To change one later, change its attribute. For functions and objects, set the `options` property.",
    };
  }
  if (area === "icons") {
    if (subpage) return undefined;
    if (slug === "accessibility" || slug === "installation" || slug === "usage") return { kind: "example", guide: true };
    return {
      kind: "example",
      description: "The package ships standalone SVG files for icons, logos, and vectors.",
      markup: '<img src="/honestui/svg/icons/search.svg" alt="Search" width="24" height="24">',
      notes: "Keep the `svg/` directory beside the other Honest UI assets. Each collection has a JSON catalog listing the SVG file IDs.",
    };
  }
  return undefined;
}
