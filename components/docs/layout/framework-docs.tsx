"use client";

import Link from "next/link";
import { Fragment, createContext, useContext, useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { useConfig } from "@/hooks/use-config";
import type { FrameworkDemoData, FrameworkDoc } from "@/lib/docs-framework-content";
import {
  getDocsFramework, getFrameworkBinding, getFrameworkExample, getFrameworkSetup,
  type FrameworkApi, type FrameworkApiEntry, type FrameworkCode, type HtmlFramework,
} from "@/lib/docs-frameworks";
import { embedCode, embedHeading, embedMarkdown, embedRow, type EmbedPage } from "@/lib/docs-embed-text";
import { aliases } from "@/scripts/docs-examples/aliases.mjs";
import { ApiHeading, ApiRow, ApiTable } from "@/components/docs/mdx/components/api-reference";
import { ComponentPreviewTabs } from "@/components/docs/component/component-preview-tabs";
import { HighlightedDemoCode } from "@/components/docs/component/highlighted-demo-code";
import styles from "@/components/docs/mdx/docs-page.module.css";
import CopyButton from "@/components/docs/mdx/components/copy-button";

export function ReactDocsOnly({ children }: { children: ReactNode }) {
  const framework = useConfig((state) => getDocsFramework(state.docsFramework));
  return framework.id === "react" ? children : null;
}

/** Content for the React guide only. */
export const ForReact = ReactDocsOnly;

/** Content for every other framework, or only for the ones listed in `only`. */
export function ForHtml({ only, children }: { only?: string; children: ReactNode }) {
  const { id } = useConfig((state) => getDocsFramework(state.docsFramework));
  return id !== "react" && (!only || only.split(/\s+/).includes(id)) ? children : null;
}

export function FrameworkName() {
  return useConfig((state) => getDocsFramework(state.docsFramework).name);
}

/** Text that differs between the React guide and the others, such as a page title. */
export function FrameworkText({ react, html }: { react?: string; html?: string }) {
  const { id } = useConfig((state) => getDocsFramework(state.docsFramework));
  return id === "react" || !html ? react : html;
}

const kebab = (name: string) => name.replace(/([A-Z])([A-Z][a-z])/g, "$1-$2").replace(/([a-z\d])([A-Z])/g, "$1-$2").toLowerCase();

/** The HTML for a React part: an element tag, a class, or undefined for a part HTML does not have. */
function htmlPart(name: string, doc: FrameworkDoc, html?: string) {
  if (doc.embed === "catalog") return name;
  if (html === "-") return undefined;
  if (html) return html;
  if (!/^[A-Z]\w*$/.test(name)) return name;
  const part = kebab(name);
  if (doc.api?.some(({ tag }) => tag === `hui-${part}`)) return `<hui-${part}>`;
  return `.hui-${aliases[part] ?? part}`;
}

/** A part in an anatomy diagram, named for the selected framework. */
export function FrameworkPart({ name, html, children }: { name: string; html?: string; children: (name: string) => ReactNode }) {
  const guide = useContext(GuideContext);
  const label = guide ? htmlPart(name, guide.doc, html) : name;
  return label === undefined ? null : children(label);
}

function InlineCode({ text }: { text: string }) {
  return text.split("`").map((part, index) => index % 2
    ? <code key={index} className="rounded bg-muted px-1 py-0.5 font-mono text-[0.88em]">{part}</code>
    : part);
}

function FrameworkCodeBlock({ file, code, language, highlight }: FrameworkCode & { highlight?: boolean }) {
  return (
    <figure className={styles.code}>
      <figcaption className={styles.codeHead}>
        <span>{file ?? language}</span>
      </figcaption>
      <span className={styles.copy}>
        <CopyButton code={code} />
      </span>
      {highlight ? (
        <HighlightedDemoCode code={code} language={language} />
      ) : (
        <pre className={styles.pre} tabIndex={0}>
          <code>{code}</code>
        </pre>
      )}
    </figure>
  );
}

const GuideContext = createContext<{ framework: HtmlFramework; doc: FrameworkDoc; demos?: Record<string, FrameworkDemoData> } | null>(null);

/** The chart or shader guide being read in a framework other than React. */
function useEmbedPage(): EmbedPage | undefined {
  const embed = useContext(GuideContext)?.doc.embed;
  return embed === "charts" || embed === "shaders" ? embed : undefined;
}

/** Inline code on chart and shader pages, named for the custom element. */
export function EmbedCode({ children, ...props }: ComponentProps<"code"> & { children: string }) {
  const embed = useEmbedPage();
  return <code {...props}>{embed ? embedCode(children, embed) : children}</code>;
}

export function EmbedApiTable(props: ComponentProps<typeof ApiTable>) {
  const embed = useEmbedPage();
  return <ApiTable label={embed === "shaders" ? "Attribute" : embed ? "Option" : undefined} {...props} />;
}

export function EmbedApiHeading({ children, ...props }: ComponentProps<typeof ApiHeading>) {
  const embed = useEmbedPage();
  return <ApiHeading {...props}>{embed && typeof children === "string" ? embedHeading(children, embed) : children}</ApiHeading>;
}

export function EmbedApiRow({ children, ...props }: Omit<ComponentProps<typeof ApiRow>, "name" | "type"> & { name: string; type?: string }) {
  const embed = useEmbedPage();
  if (!embed) return <ApiRow {...props}>{children}</ApiRow>;
  const row = embedRow(props.name, props.type, embed);
  if (!row) return null;
  return (
    <ApiRow {...props} name={row.name} type={row.type}>
      {children}
      {row.note && <> <InlineCode text={row.note} /></>}
      {row.link && <> See <Link href={row.link} className="underline underline-offset-4">Formatters</Link>.</>}
    </ApiRow>
  );
}

type PreviewRenderer = (target: HTMLElement, markup: string, signal: AbortSignal) =>
  void | (() => void) | Promise<void | (() => void)>;

const previewModules = new Map<string, Promise<{ render?: PreviewRenderer; setupDemo?: (name: string, target: HTMLElement, signal: AbortSignal) => void }>>();

function loadPreviewModule(path: string) {
  let request = previewModules.get(path);
  if (!request) {
    request = import(/* webpackIgnore: true */ /* turbopackIgnore: true */ path);
    previewModules.set(path, request);
    request.catch(() => previewModules.delete(path));
  }
  return request;
}

function FrameworkPreview({
  markup, interactive, embed, behavior, framework,
}: FrameworkDemoData & { framework: HtmlFramework }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const target = host.current;
    if (!target) return;
    const controller = new AbortController();
    let unmount: void | (() => void);
    const modules = [];
    if (interactive || /<hui-(?!(?:catalog|chart|shader|calendar-picker|color-picker-panel|kanban-list|toast-panel)\b)/.test(markup)) modules.push(loadPreviewModule("/_hui-docs/elements.global.js"));
    if (embed) modules.push(loadPreviewModule(`/_hui-docs/embeds/${embed}.js`));
    const renderer = ["vue", "svelte", "angular"].includes(framework)
      ? loadPreviewModule(`/_hui-docs/frameworks/${framework}.js`)
      : undefined;
    const actions = behavior ? loadPreviewModule("/_hui-docs/behaviors.js") : undefined;
    const toastProvider = embed === "toast-panel" ? import("@/registry/default/ui/toast") : undefined;
    Promise.all([renderer, actions, toastProvider, ...modules]).then(async ([runtime, behaviorModule, toast]) => {
      if (controller.signal.aborted) return;
      if (runtime?.render) {
        const cleanup = await runtime.render(target, markup, controller.signal);
        if (controller.signal.aborted) cleanup?.();
        else unmount = cleanup;
      } else target.innerHTML = markup;
      if (controller.signal.aborted) return;
      if (toast) {
        const panel = target.querySelector("hui-toast-panel") as (HTMLElement & { manager: typeof toast.toastManager }) | null;
        if (panel) panel.manager = toast.toastManager;
      }
      if (behavior) await behaviorModule?.setupDemo?.(behavior.name, target, controller.signal);
    }).catch((error) => {
      console.error("Unable to load the Honest UI demo", error);
      if (!controller.signal.aborted) target.textContent = "The demo could not load. Use the Code tab to view the example.";
    });
    return () => {
      controller.abort();
      unmount?.();
      target.replaceChildren();
    };
  }, [markup, framework, interactive, embed, behavior]);
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-css-tags -- Generated docs-preview asset, loaded only when a portable demo mounts. */}
      <link rel="stylesheet" href="/_hui-docs/preview.css" precedence="docs-preview" />
      {/* eslint-disable-next-line @next/next/no-css-tags -- Lazy styles for the generated catalog embed. */}
      {embed === "catalog" && <link rel="stylesheet" href="/_hui-docs/embeds/catalog.css" precedence="docs-preview" />}
      <div ref={host} className="contents" data-framework-preview={framework} />
    </>
  );
}

/** The modules an example imports, with the embed its page already loads. */
function exampleOptions(demo: FrameworkDemoData, doc: FrameworkDoc) {
  return {
    embed: demo.embed,
    loadedEmbed: doc.embed,
    module: demo.modules,
    behavior: demo.behavior?.source,
    behaviorTypeScript: demo.behavior?.typescript,
  };
}

/** Everything the examples on a page need loaded, not only its first one. */
function setupOptions(doc: FrameworkDoc, demos?: Record<string, FrameworkDemoData>) {
  return { embed: doc.embed, module: doc.module ?? (Object.values(demos ?? {}).some((demo) => demo.modules?.length) ? "*" : undefined) };
}

function FrameworkInstall() {
  const guide = useContext(GuideContext);
  if (!guide) return null;
  const setup = getFrameworkSetup(guide.framework, setupOptions(guide.doc, guide.demos));
  return (
    <div className="space-y-4">
      <p><InlineCode text={setup.instructions} /></p>
      {setup.files.map((file) => <FrameworkCodeBlock key={file.file} {...file} highlight />)}
      <ul className={styles.list}>
        {setup.notes.map((note) => <li key={note}><InlineCode text={note} /></li>)}
      </ul>
    </div>
  );
}

/** Places the setup steps anywhere in a page. */
export function FrameworkSetup() {
  return <FrameworkInstall />;
}

/** Places the page's example anywhere in a page. */
export function FrameworkExample() {
  const guide = useContext(GuideContext);
  return guide?.doc.markup ? <FrameworkCodeBlock {...getFrameworkExample(guide.framework, guide.doc.markup, guide.doc)} highlight /> : null;
}

/** Fills the binding with the parts of the page's example. */
function withParts(binding: FrameworkCode, doc: FrameworkDoc): FrameworkCode {
  const lines = doc.markup?.split("\n").slice(1, -1) ?? [];
  const code = binding.code
    .replace(/^( *)<!-- parts -->/m, (_, space: string) => lines.map((line) => `${space}${line.slice(2)}`).join("\n"))
    .replace(/^( *<(hui-[a-z-]+))(?= )/m, '$1 class="$2"');
  return { ...binding, code };
}

/** Places the code that reads and sets the page's main value anywhere in a page. */
export function FrameworkBinding() {
  const guide = useContext(GuideContext);
  const api = guide && bindingApi(guide.doc);
  const binding = api && getFrameworkBinding(guide.framework, api);
  return binding ? <FrameworkCodeBlock {...withParts(binding, guide.doc)} highlight /> : null;
}

const apiTables = [
  ["attributes", "Attribute"], ["properties", "Property"], ["methods", "Method"], ["events", "Event"], ["partAttributes", "Part attribute"],
] as const;

function apiRows(api: FrameworkApi, key: (typeof apiTables)[number][0]): FrameworkApiEntry[] {
  if (key === "events") return (api.events ?? []).map((event) => ({ name: event.name, type: event.detail, description: event.description }));
  if (key === "partAttributes") return (api.partAttributes ?? []).map((item) => ({ ...item, name: `.hui-${item.part} ${item.name}` }));
  return api[key] ?? [];
}

const styleNote = "Set these attributes on the part they belong to. Leave one out to get the default.";

function FrameworkReference({ doc }: { doc: FrameworkDoc }) {
  return (
    <>
      {doc.api?.map((api) => (
        <div key={api.tag}>
          <ApiHeading>{`<${api.tag}>`}</ApiHeading>
          {api.summary && <p><InlineCode text={api.summary} /></p>}
          {apiTables.map(([key, label]) => {
            const rows = apiRows(api, key);
            return rows.length ? (
              <ApiTable key={key} label={label} typeLabel={key === "events" ? "event.detail" : undefined} hideDefault={key === "events" || key === "methods"}>
                {rows.map((item) => (
                  <ApiRow key={item.name} name={item.name} type={item.type} default={item.default === undefined ? undefined : String(item.default)} hideDefault={key === "events" || key === "methods"}>
                    {item.description && <InlineCode text={item.description} />}
                  </ApiRow>
                ))}
              </ApiTable>
            ) : null;
          })}
        </div>
      ))}
      {doc.styles?.length ? (
        <>
          <ApiHeading>Sizes and variants</ApiHeading>
          <p>{styleNote}</p>
          <ApiTable label="Attribute">
            {doc.styles.map((style) => (
              <ApiRow key={style.part + style.attribute} name={style.attribute} type={style.values.map((value) => `"${value}"`).join(" | ")} default={style.default}>
                On <InlineCode text={`\`.hui-${style.part}\``} />
              </ApiRow>
            ))}
          </ApiTable>
        </>
      ) : null}
      {doc.parts?.length ? (
        <>
          <ApiHeading>Part classes</ApiHeading>
          <p><InlineCode text={doc.parts.map((part) => `\`hui-${part}\``).join(", ")} /></p>
        </>
      ) : null}
    </>
  );
}

function embedNote({ embed }: FrameworkDoc) {
  if (embed === "charts") return "Write the options below in the JSON, or set them as an object on the element’s `options` property. The options of a part go on its entry in `parts`, such as `{ \"part\": \"Tooltip\", \"variant\": \"frosted-glass\" }`.";
  if (embed === "shaders") return "Set the options below as attributes. Write a list or an object as JSON, and turn an option off with `\"false\"`. The `options` property and a `<script type=\"application/json\">` inside the element take the same names in camelCase, and they win over attributes.";
}

function tableMarkdown(headings: string[], rows: string[][]) {
  const cell = (text: string) => text.replaceAll("|", "\\|").replaceAll("\n", " ");
  return [headings, headings.map(() => "---"), ...rows].map((row) => `| ${row.map(cell).join(" | ")} |`).join("\n");
}

function referenceMarkdown(doc: FrameworkDoc) {
  return [
    ...(doc.api ?? []).flatMap((api) => [
      `### \`<${api.tag}>\``,
      api.summary,
      ...apiTables.map(([key, label]) => {
        const rows = apiRows(api, key);
        return rows.length ? tableMarkdown([label, key === "events" ? "event.detail" : "Type", "Default", "Description"], rows.map((item) => [
          `\`${item.name}\``, item.type ? `\`${item.type}\`` : "", item.default === undefined ? "" : `\`${item.default}\``, item.description ?? "",
        ])) : undefined;
      }),
    ]),
    doc.styles?.length && `### Sizes and variants\n\n${styleNote}\n\n${tableMarkdown(["Attribute", "Values", "Default", "On"], doc.styles.map((style) => [
      `\`${style.attribute}\``, style.values.map((value) => `\`${value}\``).join(", "), `\`${style.default}\``, `\`.hui-${style.part}\``,
    ]))}`,
    doc.parts?.length && `### Part classes\n\n${doc.parts.map((part) => `\`hui-${part}\``).join(", ")}`,
  ].filter(Boolean).join("\n\n");
}

function bindingApi(doc: FrameworkDoc) {
  // An embed page leads with the embed, so its binding is the one to show.
  return (doc.embed ? doc.api?.slice(0, 1) : doc.api)?.find((api) => api.model);
}

const bindingText = (api: FrameworkApi) => `Listen for \`${api.model!.event}\` to read the value, and set \`${api.model!.attribute}\` to change it. The check on the target skips events from controls inside the element.`;

function codeMarkdown({ code, language, file }: FrameworkCode) {
  const fence = "```";
  return [file && `**${file}**`, `${fence}${language}\n${code}\n${fence}`].filter(Boolean).join("\n\n");
}

/** Inline code and links. */
function GuideText({ text }: { text: string }) {
  return text.split(/(\[[^\]]+\]\([^)]+\))/).map((part, index) => {
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    return link ? <Link key={index} href={link[2]} className="underline underline-offset-4"><InlineCode text={link[1]} /></Link> : <InlineCode key={index} text={part} />;
  });
}

const startPlace: Record<HtmlFramework, string> = {
  html: "Paste this into the `<body>` of your page.",
  vue: "Save this component, then render `<Example />` in `App.vue`.",
  svelte: "Save this component, then render `<Example />` in a page, such as `src/routes/+page.svelte` in SvelteKit.",
  angular: "Save this component, add `ExampleComponent` to the `imports` of your root component, and write `<app-example />` in its template.",
  rails: "Paste this into a view that uses the layout from step 1.",
  django: "Paste this into a template that extends `base.html`.",
  wordpress: "Paste this into a Custom HTML block or a theme template.",
  webflow: "Paste this into a Code Embed, then publish the site.",
};

export const startTabs = `<hui-tabs class="hui-tabs" value="account">
  <div class="hui-tabs-list" aria-label="Settings">
    <button class="hui-tabs-trigger" type="button" data-value="account">Account</button>
    <button class="hui-tabs-trigger" type="button" data-value="security">Security</button>
  </div>
  <div class="hui-tabs-content" data-value="account">Change your name and email.</div>
  <div class="hui-tabs-content" data-value="security" hidden>Change your password.</div>
</hui-tabs>`;

const startRequirements: Record<HtmlFramework, string> = {
  html: "You need a folder your site serves. The commands also use Node.js 20.18.1 or later to download the package. To skip them, load the files from the CDN in step 1.",
  vue: "You need a Vue 3 project and Node.js 20.18.1 or later.",
  svelte: "You need a Svelte 5 project and Node.js 20.18.1 or later.",
  angular: "You need an Angular project with standalone components and Node.js 20.18.1 or later.",
  rails: "You need a Rails app. The commands use Node.js 20.18.1 or later to download the package, and your app does not need Node.js to run.",
  django: "You need a Django project with a base template. The commands use Node.js 20.18.1 or later to download the package, and your project does not need Node.js to run.",
  wordpress: "You need a theme you can edit. The commands use Node.js 20.18.1 or later on your computer to download the package, and the site does not need Node.js to run.",
  webflow: "You need a Webflow site on a plan that includes custom code. There is nothing to install.",
};

/** Guide sections that are written for the frameworks other than React. */
function guideBlocks(section: string, framework: HtmlFramework, doc: FrameworkDoc): (string | FrameworkCode)[] | undefined {
  const { name } = getDocsFramework(framework);
  const bundled = framework === "vue" || framework === "svelte" || framework === "angular";
  switch (section) {
    case "start-intro":
      return [`Honest UI works in ${name} without React. You load a stylesheet and a script, then write HTML with \`hui-*\` classes and elements.`];
    case "start-requirements":
      return [startRequirements[framework]];
    case "start-add":
      return [
        "A component is HTML. A native button with the `hui-button` class is an Honest UI button, and no source is copied into your project.",
        "Attributes change how it looks. For example, add `data-variant=\"outline\"` for an outlined button.",
      ];
    case "start-use":
      return [
        startPlace[framework],
        ...(doc.markup ? [getFrameworkExample(framework, doc.markup)] : []),
        "The button should look like the one below, and pressing `Tab` should show an outline around it. If it has no colors, check that `<html>` has `data-theme`. If it has no styling at all, check that the stylesheet loads.",
      ];
    case "start-more":
      return [
        bundled
          ? "Components with behavior, such as tabs and dialogs, are custom elements. Import `honestui/elements` once, or one element where you use it:"
          : "Components with behavior, such as tabs and dialogs, are custom elements. The script from step 1 runs all of them:",
        getFrameworkExample(framework, startTabs, { module: "tabs" }),
        "Every component page has its own markup, options, and events. The [component guide](/docs/component-guide) helps you choose.",
      ];
    case "start-manual":
      return [`The CLI copies React source, so you do not need it in ${name}. [HTML and framework setup](/docs/html) lists every file in the package, and covers events, forms, and dark mode.`];
    case "styling-component":
      return [
        "Write a CSS rule for the component's class. This adds a `quiet` variant to every button that asks for it:",
        { language: "css", file: "Your stylesheet", code: `.hui-button[data-variant="quiet"] {
  color: var(--hui-color-foreground-base-secondary);
  background: transparent;
  border-color: transparent;
}

.hui-button[data-variant="quiet"]:hover {
  color: var(--hui-color-foreground-base-primary);
}` },
        getFrameworkExample(framework, '<button class="hui-button" type="button" data-variant="quiet">Skip for now</button>'),
        bundled
          ? "`honestui/html.css` is in cascade layers, so a rule of yours outside a layer wins. Put it in a global stylesheet, not in scoped component styles."
          : "Load your stylesheet after `html.embed.min.css`, which is not in cascade layers. A rule with one class and one attribute, like the one above, then wins.",
        "Add a variant when you will use it more than once. Colors, spacing, and corners are safe to change. Keep the focus outline.",
      ];
    case "styling-instance":
      return doc.markup ? ["Use your own class or an inline style:", getFrameworkExample(framework, doc.markup)] : undefined;
  }
}

/** The Markdown of a guide section, for Copy Page. */
function guideMarkdown(section: string, framework: HtmlFramework, doc: FrameworkDoc) {
  return (guideBlocks(section, framework, doc) ?? []).map((block) => typeof block === "string" ? block : codeMarkdown(block)).join("\n\n");
}

const guideHeadings: Record<string, string> = {
  "Before you start": "start-requirements",
  "1. Initialize Honest UI": "installation",
  "2. Add your first component": "start-add",
  "3. Use the component": "start-use",
  "Add more components": "start-more",
  "Install without the CLI": "start-manual",
  "Change one component": "styling-component",
  "Change one instance": "styling-instance",
};

export function FrameworkSection({ section, children }: { section: string; children?: ReactNode }) {
  const guide = useContext(GuideContext);
  if (!guide) return section === "start-use" ? null : children;
  const { framework, doc } = guide;
  if (section === "start-use-react") return null;
  const guideSection = guideBlocks(section, framework, doc);
  if (guideSection) return (
    <div className="space-y-4">
      {guideSection.map((block, index) => typeof block === "string"
        ? <p key={index}><GuideText text={block} /></p>
        : <FrameworkCodeBlock key={index} {...block} highlight />)}
      {section === "start-use" && children}
    </div>
  );
  if (section === "installation") return <FrameworkInstall />;
  if (section === "usage") {
    const api = bindingApi(doc);
    const binding = api && getFrameworkBinding(framework, api);
    return (
      <div className="space-y-4">
        {doc.markup && <FrameworkCodeBlock {...getFrameworkExample(framework, doc.markup, doc)} highlight />}
        {doc.notes && <p><InlineCode text={doc.notes} /></p>}
        {api && binding && (
          <>
            <p><InlineCode text={bindingText(api)} /></p>
            <FrameworkCodeBlock {...binding} highlight />
          </>
        )}
      </div>
    );
  }
  if (section === "react-code") return null;
  if (section !== "reference") return children;
  return (
    <>
      <FrameworkReference doc={doc} />
      {doc.embed && (
        <>
          {embedNote(doc) && <p className="mt-6"><InlineCode text={embedNote(doc)!} /></p>}
          {children}
        </>
      )}
    </>
  );
}

export function FrameworkDemo({
  name, demo, children, ...previewProps
}: {
  name: string;
  demo?: FrameworkDemoData;
  children: ReactNode;
} & Pick<ComponentProps<typeof ComponentPreviewTabs>, "title" | "className" | "align" | "containerClassName" | "previewClassName" | "hideCode" | "playground">) {
  const guide = useContext(GuideContext);
  if (!guide) return children;
  const { framework, doc } = guide;
  if (!demo && previewProps.playground && doc.embed === "shaders") return children;
  if (!demo) {
    return (
      <div>
        {children}
        <p className="-mt-12 mb-16 text-xs text-muted-foreground">React reference demo</p>
      </div>
    );
  }
  const code = getFrameworkExample(framework, demo.code ?? demo.markup, exampleOptions(demo, doc));
  const embed = doc.embed === "charts" || doc.embed === "shaders" ? doc.embed : undefined;
  const title = previewProps.title && embed ? embedCode(previewProps.title, embed) : previewProps.title ?? name;
  return (
    <ComponentPreviewTabs
      {...previewProps}
      hideCode={demo.embed === "catalog" ? false : previewProps.hideCode}
      title={title}
      data-component-preview={name}
      component={<FrameworkPreview key={framework} {...demo} framework={framework} />}
      source={<FrameworkCodeBlock {...code} highlight />}
    />
  );
}

/** Blocks and screens share the full-width preview with the React guide. */
export function CatalogCode({ type, children }: { type: string; children?: ReactNode }) {
  const guide = useContext(GuideContext);
  if (!guide) return children;
  const markup = guide.demos?.[type]?.markup ?? `<hui-catalog type="${type}"></hui-catalog>`;
  return <FrameworkCodeBlock {...getFrameworkExample(guide.framework, markup, guide.doc)} highlight />;
}

export function FrameworkDocs({ path, title: reactTitle, htmlTitle, doc, prepared, demos, children }: {
  path: string;
  title: string;
  htmlTitle?: string;
  doc: FrameworkDoc | undefined;
  prepared?: string;
  demos?: Record<string, FrameworkDemoData>;
  children: ReactNode;
}) {
  const framework = useConfig((state) => getDocsFramework(state.docsFramework));
  const title = framework.id === "react" ? reactTitle : htmlTitle ?? reactTitle;
  if (!doc) return children;

  if (doc.guide) {
    // The HTML guide can insert setup details before the content. Key the
    // content so a switch keeps the gallery, selection and previews mounted.
    const content = <Fragment key="guide-content">{children}</Fragment>;
    if (framework.id === "react") return (
      <GuideContext.Provider value={null}>
        <article data-docs-framework="react" data-docs-framework-path={path}>{content}</article>
      </GuideContext.Provider>
    );
    const options = setupOptions(doc, demos);
    const setup = getFrameworkSetup(framework.id, options);
    const installation = [setup.instructions, ...setup.files.map(codeMarkdown), setup.notes.map((note) => `- ${note}`).join("\n")].join("\n\n");
    const example = doc.markup ? codeMarkdown(getFrameworkExample(framework.id, doc.markup, doc)) : "";
    const api = bindingApi(doc);
    const binding = api && getFrameworkBinding(framework.id, api);
    const usage = [example, doc.notes, binding && bindingText(api), binding && codeMarkdown(binding)].filter(Boolean).join("\n\n");
    const reference = referenceMarkdown(doc);
    const source = doc.embed === "charts" || doc.embed === "shaders" ? embedMarkdown(prepared ?? "", doc.embed) : prepared ?? "";
    const isGuide = path === "/docs/get-started" || path === "/docs/styling";
    const identifiers = doc.catalogTypes?.map(type => `- \`${type}\``).join("\n");
    const catalogIntro = doc.embed === "catalog" ? [
      doc.needsSetup && installation,
      identifiers && `Component types for \`<hui-catalog>\`\n\n${identifiers}\n\n${doc.notes}`,
    ].filter(Boolean).join("\n\n") : "";
    const body = (isGuide ? source
      .replace(/^(?!#|`|\s)[^\n]+\n+(?=## Before you start)/m, () => `${guideMarkdown("start-intro", framework.id, doc)}\n\n`)
      .replace(/^## (.+)\n[\s\S]*?(?=^## |$(?![\s\S]))/gm, (content: string, heading: string) => {
        const section = guideHeadings[heading.trim()];
        return section ? `## ${heading.trim()}\n\n${section === "installation" ? installation : guideMarkdown(section, framework.id, doc)}\n\n` : content;
      }) : source)
      .replace(/<ForHtml only="([^"]*)">\n?([\s\S]*?)<\/ForHtml>\n?/g, (_, only: string, content: string) => only.split(/\s+/).includes(framework.id) ? content : "")
      .replace(/<\/ForHtml>\n?/g, "")
      .replace(/<FrameworkName\s*\/>/g, framework.name)
      .replace(/<FrameworkSetup\s*\/>/g, () => installation)
      .replace(/<FrameworkExample\s*\/>/g, () => example)
      .replace(/<FrameworkBinding\s*\/>/g, () => binding ? codeMarkdown(withParts(binding, doc)) : "")
      .replace(/^## Installation\s*\n[\s\S]*?(?=^## |$(?![\s\S]))/im, () => `## Installation\n\n${installation}\n\n`)
      .replace(/^## Usage\s*\n([\s\S]*?)(?=^## |$(?![\s\S]))/im, (_, section: string) =>
        `## Usage\n\n${usage}\n\n${section.replace(/^```(?:tsx|jsx|ts|js)[^\n]*\n[\s\S]*?^```[ \t]*$/gm, "").trim()}\n\n`)
      .replace(/^## API(?: reference)?\s*\n([\s\S]*?)(?=^## |$(?![\s\S]))/im, (_, section: string) => `## API reference\n\n${reference}\n\n${doc.embed ? [embedNote(doc), section.trim()].filter(Boolean).join("\n\n") : ""}\n\n`)
      .replace(/^[ \t]*<\/?Anatomy\b[^>]*>\n?|^[ \t]*<\/AnatomyItem>\n?/gm, "")
      .replace(/^([ \t]*)<AnatomyItem\b([^>]*?)\/?>/gm, (_, space: string, attributes: string) => {
        const read = (key: string) => attributes.match(new RegExp(`\\b${key}="([^"]*)"`))?.[1];
        const part = htmlPart(read("name") ?? "", doc, read("html"));
        return part ? `${space}- \`${part}\` ${read("description") ?? ""}` : "";
      })
      .replace(/<!-- hui-demo:([a-z0-9/-]+) -->/g, (_, name: string) => {
        const demo = demos?.[name];
        return demo ? codeMarkdown(getFrameworkExample(framework.id, demo.code ?? demo.markup, exampleOptions(demo, doc))) : "*Open the page to see this demo.*";
      })
      .replace(/\n{3,}/g, "\n\n");
    return (
      <GuideContext.Provider value={{ framework: framework.id, doc, demos }}>
        <article data-docs-framework={framework.id} data-docs-framework-path={path} data-docs-framework-markdown={`# ${title} · ${framework.name}\n\n${[catalogIntro, body.trim()].filter(Boolean).join("\n\n")}\n`}>
          {doc.needsSetup && <details className="my-6"><summary className="cursor-pointer">Set up Honest UI for {framework.name}</summary><FrameworkInstall /></details>}
          {Boolean(doc.catalogTypes?.length) && (
            <details className="my-6">
              <summary className="cursor-pointer">Use with your own data</summary>
              <p><InlineCode text={doc.notes!} /></p>
              <ul>{doc.catalogTypes?.map(type => <li key={type}><code>{type}</code></li>)}</ul>
              <FrameworkReference doc={doc} />
            </details>
          )}
          {content}
        </article>
      </GuideContext.Provider>
    );
  }

  if (framework.id === "react") return children;
  const setup = getFrameworkSetup(framework.id, doc);
  const usage = doc.markup && getFrameworkExample(framework.id, doc.markup, doc);
  const description = doc.description ?? `Use ${title} in ${framework.name} with the Honest UI stylesheet${doc.module ? " and its custom element" : ""}.`;
  const snippets = (entries: FrameworkCode[]) => entries.map(({ file, code, language }) => [
    file && `**${file}**`, `\`\`\`${language}\n${code}\n\`\`\``,
  ].filter(Boolean).join("\n\n")).join("\n\n");
  const markdown = [
    `# ${title} · ${framework.name}`,
    description,
    "## Installation",
    setup.instructions,
    snippets(setup.files),
    usage && "## Usage",
    usage && snippets([usage]),
    doc.notes,
    doc.attributes?.length && `## Attributes\n\n${doc.attributes.map((attribute) => `- \`${attribute}\``).join("\n")}`,
    doc.parts?.length && `## Parts\n\n${doc.parts.map((part) => `- \`hui-${part}\``).join("\n")}`,
    "[HTML and framework setup](/docs/html)",
  ].filter(Boolean).join("\n\n") + "\n";

  return (
    <article
      className="space-y-8"
      data-docs-framework={framework.id}
      data-docs-framework-path={path}
      data-docs-framework-markdown={markdown}
    >
      <p><InlineCode text={description} /></p>
      {doc.preview && doc.markup && <FrameworkPreview markup={doc.markup} interactive={Boolean(doc.module)} embed={doc.embed} framework={framework.id} />}
      <section className="space-y-3">
        <h2 className={styles.h2} data-slot="docs-heading" id="installation">Installation</h2>
        <p><InlineCode text={setup.instructions} /></p>
        {setup.files.map((file, index) => <FrameworkCodeBlock key={index} {...file} />)}
      </section>
      {(usage || doc.notes) && (
        <section className="space-y-3">
          <h2 className={styles.h2} data-slot="docs-heading" id="usage">Usage</h2>
          {usage && <FrameworkCodeBlock {...usage} />}
          {doc.notes && <p><InlineCode text={doc.notes} /></p>}
        </section>
      )}
      {Boolean(doc.attributes?.length || doc.parts?.length) && (
        <section className="space-y-3">
          <h2 className={styles.h2} data-slot="docs-heading" id="reference">Reference</h2>
          {doc.attributes?.length ? <p><strong>Attributes</strong> <InlineCode text={doc.attributes.map((item) => `\`${item}\``).join(", ")} /></p> : null}
          {doc.parts?.length ? <p><strong>Part classes</strong> <InlineCode text={doc.parts.map((item) => `\`hui-${item}\``).join(", ")} /></p> : null}
        </section>
      )}
      {path !== "/docs/html" && <Link href="/docs/html" className="inline-block underline underline-offset-4">HTML and framework setup</Link>}
    </article>
  );
}

export function FrameworkToc({ doc, children }: { doc: FrameworkDoc; children: ReactNode }) {
  const framework = useConfig((state) => getDocsFramework(state.docsFramework));
  if (framework.id === "react" || doc.guide) return children;
  return (
    <nav aria-label="On this page" className="w-64 space-y-2 px-4 text-sm text-muted-foreground">
      <p className="font-medium text-foreground">On this page</p>
      <a className="block hover:text-foreground" href="#installation">Installation</a>
      {(doc.markup || doc.notes) && <a className="block hover:text-foreground" href="#usage">Usage</a>}
      {Boolean(doc.attributes?.length || doc.parts?.length) && <a className="block hover:text-foreground" href="#reference">Reference</a>}
    </nav>
  );
}
