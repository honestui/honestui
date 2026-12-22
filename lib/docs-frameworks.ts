export const docsFrameworks = [
  { id: "react", name: "React" },
  { id: "html", name: "HTML" },
  { id: "vue", name: "Vue" },
  { id: "svelte", name: "Svelte" },
  { id: "angular", name: "Angular" },
  { id: "rails", name: "Rails" },
  { id: "django", name: "Django" },
  { id: "wordpress", name: "WordPress" },
  { id: "webflow", name: "Webflow" },
] as const;

export type DocsFramework = (typeof docsFrameworks)[number]["id"];
export type HtmlFramework = Exclude<DocsFramework, "react">;

export function getDocsFramework(value: unknown) {
  return docsFrameworks.find((framework) => framework.id === value) ?? docsFrameworks[0];
}

export type FrameworkCode = { code: string; language: string; file?: string };

export type FrameworkEmbed = "catalog" | "charts" | "shaders" | "calendar-picker" | "color-picker-panel" | "kanban-list" | "toast-panel";
type ExampleOptions = {
  module?: string | string[];
  embed?: FrameworkEmbed;
  /** The embed the page's setup already loads. */
  loadedEmbed?: FrameworkEmbed;
  behavior?: string;
  behaviorTypeScript?: string;
};
/** Set from the package in next.config.ts. */
const packageVersion = process.env.HONESTUI_VERSION ?? "latest";
const assetRoot = "/honestui";
const css = "html.embed.min.css";
const examplesCss = "html.examples.embed.css";
const runtime = "elements.global.js";
const cdn = `https://cdn.jsdelivr.net/npm/honestui@${packageVersion}/dist`;
const cssTag = `<link rel="stylesheet" href="${assetRoot}/${css}">`;
const jsTag = `<script defer src="${assetRoot}/${runtime}"></script>`;

function modulePaths({ module, embed }: ExampleOptions) {
  const modules = module === undefined ? [] : Array.isArray(module) ? module : [module];
  return [
    ...modules.map((name) => name === "*" ? "honestui/elements" : `honestui/elements/${name}`),
    ...(embed ? [`honestui/elements/${embed}`] : []),
  ];
}

function embedStylesheet(embed?: FrameworkEmbed) {
  if (embed === "charts") return "charts.css";
  if (embed === "catalog" || embed === "calendar-picker" || embed === "color-picker-panel" || embed === "shaders" || embed === "toast-panel") return `embeds/${embed}.css`;
}

/** Copies the files a page needs out of the npm package. */
function copyCommands(target: string, { module, embed }: ExampleOptions) {
  const dist = "node_modules/honestui/dist";
  const stylePath = embedStylesheet(embed);
  const files = [css, examplesCss, module && runtime, stylePath === "charts.css" && stylePath].filter(Boolean);
  return {
    code: [
      "npm install honestui",
      `mkdir -p ${target}`,
      `cp ${files.map((file) => `${dist}/${file}`).join(" ")} ${target}/`,
      embed && `cp -R ${dist}/embeds ${target}/`,
    ].filter(Boolean).join("\n"),
    language: "bash",
    file: "Terminal",
  };
}

export type FrameworkSetup = { instructions: string; files: FrameworkCode[]; notes: string[] };

const examplesNote = "`html.examples.embed.css` holds the layout classes in the examples and only affects elements inside `.hui-example`. With Tailwind CSS v4, or your own layout, leave out that file and the wrapper.";
const bundledExamplesNote = "`honestui/html.examples.css` holds the layout classes in the examples and only affects elements inside `.hui-example`. With Tailwind CSS v4, or your own layout, leave out its import and the wrapper.";

const themeNote = "Components take their colors from `data-theme`, which is `light` or `dark`. Without it they have no colors.";

export function getFrameworkSetup(framework: HtmlFramework, options: ExampleOptions): FrameworkSetup {
  const { module, embed } = options;
  const stylePath = embedStylesheet(embed);
  const embedScript = embed && `<script type="module" src="${assetRoot}/embeds/${embed}.js"></script>`;
  const extraCss = stylePath && `<link rel="stylesheet" href="${assetRoot}/${stylePath}">`;
  const examplesTag = `<link rel="stylesheet" href="${assetRoot}/${examplesCss}">`;
  const tags = [examplesTag, cssTag, extraCss, module && jsTag, embedScript].filter(Boolean).join("\n");
  const npm = { code: "npm install honestui", language: "bash", file: "Terminal" };
  const loads = module || embed
    ? "Load them once, in the template every page shares."
    : "This component is CSS only, so there is no script to load.";
  const folders = embed ? ["Keep the `embeds/` folder together. Its scripts load their own chunks from it."] : [];
  switch (framework) {
    case "html":
      return {
        instructions: `Copy the files from the npm package into a folder your site serves, here \`public/honestui/\`, then link them. ${loads}`,
        files: [copyCommands("public/honestui", options), { code: `<html lang="en" data-theme="light">\n  <head>\n${indent(tags, 4)}\n  </head>`, language: "html", file: "index.html" }],
        notes: [themeNote, ...folders, `No build step? Use \`${cdn}/\` in place of \`${assetRoot}/\` and skip the copy.`, examplesNote],
      };
    case "vue":
      return {
        instructions: "Install the package. Then tell the Vue compiler that `hui-*` tags are custom elements, or it warns about unknown components.",
        files: [npm, {
          code: `import { defineConfig } from "vite"
import vue from "@vitejs/plugin-vue"

export default defineConfig({
  plugins: [
    vue({
      template: {
        compilerOptions: { isCustomElement: tag => tag.startsWith("hui-") },
      },
    }),
  ],
})`,
          language: "ts",
          file: "vite.config.ts",
        }, { code: '<html lang="en" data-theme="light">', language: "html", file: "index.html" }],
        notes: [themeNote, "In Nuxt, set `vue.compilerOptions.isCustomElement` and `app.head.htmlAttrs` in `nuxt.config.ts` instead.", bundledExamplesNote],
      };
    case "svelte":
      return {
        instructions: "Install the package in a Svelte 5 project. Svelte renders `hui-*` tags as they are, so there is no compiler option to set.",
        files: [npm, { code: '<html lang="en" data-theme="light">', language: "html", file: "src/app.html in SvelteKit, or index.html" }],
        notes: [themeNote, "Each example imports what it needs. In SvelteKit, you can move the stylesheet imports to `src/routes/+layout.svelte`.", bundledExamplesNote],
      };
    case "angular":
      return {
        instructions: "Install the package and load the stylesheets globally. A component that uses `hui-*` tags lists `CUSTOM_ELEMENTS_SCHEMA` in its `schemas`.",
        files: [npm, {
          code: ['@import "honestui/html.examples.css";', '@import "honestui/html.css";', stylePath ? `@import "honestui/${embed}.css";` : ""].filter(Boolean).join("\n"),
          language: "css",
          file: "src/styles.css",
        }, { code: '<html lang="en" data-theme="light">', language: "html", file: "src/index.html" }],
        notes: [themeNote, bundledExamplesNote],
      };
    case "rails":
      return {
        instructions: `Copy the files into \`public/honestui/\`, then add the helpers to the \`<head>\` of your application layout. ${loads}`,
        files: [copyCommands("public/honestui", options), {
          code: `<html lang="en" data-theme="light">\n  <head>\n${indent([
            `<%= stylesheet_link_tag "${assetRoot}/${examplesCss}", "data-turbo-track": "reload" %>`,
            `<%= stylesheet_link_tag "${assetRoot}/${css}", "data-turbo-track": "reload" %>`,
            stylePath ? `<%= stylesheet_link_tag "${assetRoot}/${stylePath}", "data-turbo-track": "reload" %>` : "",
            module ? `<%= javascript_include_tag "${assetRoot}/${runtime}", defer: true, "data-turbo-track": "reload" %>` : "",
            embed ? `<%= javascript_include_tag "${assetRoot}/embeds/${embed}.js", type: "module", "data-turbo-track": "reload" %>` : "",
          ].filter(Boolean).join("\n"), 4)}\n  </head>`,
          language: "erb",
          file: "app/views/layouts/application.html.erb",
        }],
        notes: [themeNote, ...folders, "The elements start again by themselves after a Turbo visit.", examplesNote],
      };
    case "django":
      return {
        instructions: `Copy the files into a static folder, then load them in the base template. ${loads}`,
        files: [copyCommands("static/honestui", options), {
          code: `{% load static %}\n<html lang="en" data-theme="light">\n  <head>\n${indent(tags.replace(/"\/honestui\/([^"]+)"/g, "\"{% static 'honestui/$1' %}\""), 4)}\n  </head>`,
          language: "django",
          file: "templates/base.html",
        }],
        notes: [
          themeNote,
          ...(embed ? ["Keep the `embeds/` folder together. With a hashed static-files storage, exclude `honestui/embeds/`, because its scripts load their chunks by name."] : []),
          "A project-level `static/` folder must be listed in `STATICFILES_DIRS`. Run `collectstatic` when you deploy.",
          examplesNote,
        ],
      };
    case "wordpress":
      return {
        instructions: "Copy the files into your theme, then enqueue them. Use a child theme so that an update does not remove them.",
        files: [copyCommands("wp-content/themes/YOUR_THEME/honestui", options), {
          code: [
            "add_action('wp_enqueue_scripts', function () {",
            "    $assets = get_theme_file_uri('/honestui');",
            `    wp_enqueue_style('honestui-examples', $assets . '/${examplesCss}', [], '${packageVersion}');`,
            `    wp_enqueue_style('honestui-html', $assets . '/${css}', ['honestui-examples'], '${packageVersion}');`,
            stylePath ? `    wp_enqueue_style('honestui-${embed}', $assets . '/${stylePath}', ['honestui-html'], '${packageVersion}');` : "",
            module ? `    wp_enqueue_script('honestui-elements', $assets . '/${runtime}', [], '${packageVersion}', true);` : "",
            embed ? `    wp_enqueue_script_module('honestui-${embed}', $assets . '/embeds/${embed}.js', [], '${packageVersion}');` : "",
            "});",
            "",
            "add_filter('language_attributes', function ($attributes) {",
            "    return $attributes . ' data-theme=\"light\"';",
            "});",
          ].filter((line, index, lines) => line || lines[index + 1]?.startsWith("add_filter")).join("\n"),
          language: "php",
          file: "functions.php",
        }],
        notes: [
          themeNote,
          ...folders,
          "Put the markup in a theme template, a pattern, or a Custom HTML block. WordPress removes custom tags and scripts from blocks saved by people without the `unfiltered_html` permission.",
          ...(embed ? ["`wp_enqueue_script_module` needs WordPress 6.5 or later."] : []),
          examplesNote.replace("leave out that file", "leave out that line"),
        ],
      };
    case "webflow":
      return {
        instructions: "Open Site settings, then Custom code. Paste the first block in Head code" + (module || embed ? " and the second in Footer code." : ".") + " Publish the site to see it, because the Designer does not run custom code.",
        files: [
          { code: ['<script>document.documentElement.dataset.theme = "light"</script>', examplesTag, cssTag, extraCss].filter(Boolean).join("\n").replaceAll(`${assetRoot}/`, `${cdn}/`), language: "html", file: "Head code" },
          ...(module || embed ? [{ code: [module && jsTag, embedScript].filter(Boolean).join("\n").replaceAll(`${assetRoot}/`, `${cdn}/`), language: "html", file: "Footer code" }] : []),
        ],
        notes: [themeNote, "Then add a Code Embed where the component goes and paste the example into it. A Code Embed holds up to 50,000 characters.", examplesNote.replace("leave out that file", "leave out that line")],
      };
  }
}

/** Lines a template needs when an example uses an embed the page setup does not load. */
function embedTags(framework: HtmlFramework, { embed, loadedEmbed }: ExampleOptions) {
  if (!embed || embed === loadedEmbed) return "";
  const stylePath = embedStylesheet(embed);
  const tags = [
    stylePath && `<link rel="stylesheet" href="${assetRoot}/${stylePath}">`,
    `<script type="module" src="${assetRoot}/embeds/${embed}.js"></script>`,
  ].filter(Boolean).join("\n");
  const base = { wordpress: "/wp-content/themes/YOUR_THEME/honestui/", webflow: `${cdn}/` } as Partial<Record<HtmlFramework, string>>;
  const located = tags.replaceAll(`${assetRoot}/`, base[framework] ?? `${assetRoot}/`);
  return `${framework === "django" ? located.replace(/"\/honestui\/([^"]+)"/g, "\"{% static 'honestui/$1' %}\"") : located}\n\n`;
}

function indent(markup: string, spaces: number) {
  return markup.split("\n").map((line) => line ? " ".repeat(spaces) + line : line).join("\n");
}

export function getFrameworkExample(framework: HtmlFramework, markup: string, options: ExampleOptions = {}): FrameworkCode {
  const modules = modulePaths(options);
  const behavior = options.behavior;
  const behaviorSetup = behavior ? `const setupDemo = ${behavior};` : "";
  // A module runs after the elements are defined and keeps its names to itself.
  const markupWithScript = embedTags(framework, options) + (behavior
    ? `<div id="honestui-demo" style="display: contents">\n${indent(markup, 2)}\n</div>\n<script type="module">\n${behaviorSetup}\nsetupDemo(document.getElementById("honestui-demo"));\n</script>`
    : markup);
  const imports = [...(markup.includes('class="hui-example"') ? ["honestui/html.examples.css"] : []), "honestui/html.css", ...(embedStylesheet(options.embed) ? [`honestui/${options.embed}.css`] : []), ...modules]
    .map((path) => `import "${path}";`).join("\n");
  // Vue and Svelte SFCs reserve script tags. Bind the options object in the template.
  const definitions: string[] = [];
  const translated = (binding: (name: string) => string) => markup.replace(
    /(<hui-(catalog|chart|calendar-picker|color-picker-panel|kanban-list)\b[^>]*>)([\s\S]*?)<script type="application\/json">\s*([\s\S]*?)\s*<\/script>/g,
    (_, opening: string, tag: "catalog" | "chart" | "calendar-picker" | "color-picker-panel" | "kanban-list", content: string) => {
      const prefix = { catalog: "componentOptions", chart: "chartOptions", "calendar-picker": "calendarOptions", "color-picker-panel": "pickerOptions", "kanban-list": "kanbanOptions" }[tag];
      const name = definitions.length ? `${prefix}${definitions.length + 1}` : prefix;
      definitions.push(name);
      return opening.slice(0, -1) + binding(name) + ">" + content;
    },
  );
  const declarations = () => {
    let index = 0;
    return "\n" + Array.from(markup.matchAll(/<script type="application\/json">\s*([\s\S]*?)\s*<\/script>/g))
      .map(([, json]) => {
        const margin = /\n( *)[}\]]$/.exec(json)?.[1] ?? "";
        return `const ${definitions[index++]} = ${json.replaceAll(`\n${margin}`, "\n").replaceAll("<", "\\u003c")};`;
      }).join("\n");
  };
  switch (framework) {
    case "vue": {
      const template = translated((name) => ` :options.prop="${name}"`).replaceAll("{{", "&#123;&#123;");
      const setup = behavior ? `\nimport { onMounted, onUnmounted, ref } from "vue";\nconst root = ref(null);\nconst lifecycle = new AbortController();\n${behaviorSetup}\nonMounted(() => setupDemo(root.value, lifecycle.signal));\nonUnmounted(() => lifecycle.abort());` : "";
      const view = behavior ? `<div ref="root" style="display: contents">\n${indent(template, 2)}\n</div>` : template;
      return { code: `<script setup>\n${imports}${definitions.length ? declarations() : ""}${setup}\n</script>\n\n<template>\n${indent(view, 2)}\n</template>`, language: "vue", file: "Example.vue" };
    }
    case "svelte": {
      const template = translated((name) => `\u0000${name}\u0001`)
        .replaceAll("{", "&#123;").replaceAll("}", "&#125;")
        .replace(/\u0000(\w+)\u0001/g, " options={$1}");
      const setup = behavior ? `\nimport { onMount } from "svelte";\nlet root;\n${behaviorSetup}\nonMount(() => {\n  const lifecycle = new AbortController();\n  setupDemo(root, lifecycle.signal);\n  return () => lifecycle.abort();\n});` : "";
      const view = behavior ? `<div bind:this={root} style="display: contents">\n${indent(template, 2)}\n</div>` : template;
      return { code: `<script>\n${indent(imports + (definitions.length ? declarations() : "") + setup, 2)}\n</script>\n\n${view}`, language: "svelte", file: "Example.svelte" };
    }
    case "angular": {
      // Angular reads braces and @ in text as template syntax.
      const template = translated((name) => ` [options]="${name}"`)
        .replace(/>[^<]+</g, (text) => text.replaceAll("{", "&#123;").replaceAll("}", "&#125;").replaceAll("@", "&#64;"));
      const escaped = template.replaceAll("\\", "\\\\").replaceAll("`", "\\`").replaceAll("${", "\\${");
      const lifecycleImports = behavior ? ", afterNextRender, DestroyRef, ElementRef, inject" : "";
      const typedBehavior = options.behaviorTypeScript ? `const setupDemo = ${options.behaviorTypeScript};` : behaviorSetup
        .replace("(root, signal)", "(root: HTMLElement, signal: AbortSignal)")
        .replace('list.querySelectorAll("[data-task-status]")', 'list.querySelectorAll<HTMLElement>("[data-task-status]")')
        .replace('root.querySelector("[data-preference-spinner]")', 'root.querySelector<HTMLElement>("[data-preference-spinner]")')
        .replace("const href = (page)", "const href = (page: number)")
        .replace("const setLink = (anchor, target)", "const setLink = (anchor: HTMLAnchorElement, target: number)")
        .replace("const renderResults = (page)", "const renderResults = (page: number)")
        .replace("const renderBoundary = (link, target)", "const renderBoundary = (link: Element | null, target: number)")
        .replace("const view = (page)", "const view = (page: number)")
        .replace("const setPending = (value)", "const setPending = (value: boolean)")
        .replace("const save = (event)", "const save = (event: Event)")
        .replace("const render = (next)", "const render = (next: string)")
        .replace("const render = (connected)", "const render = (connected: boolean)")
        .replace("const render = (saved)", "const render = (saved: boolean)")
        .replace("const update = (count, visible)", "const update = (count: number, visible: number)")
        .replace("let timer;", "let timer: ReturnType<typeof setTimeout> | undefined;")
        .replace("function update(event)", "function update(event: Event)")
        .replace("const dateFor = (button)", "const dateFor = (button: Element)")
        .replace("const update = (date)", "const update = (date: Date | undefined)")
        .replace("onMonthChange: (month)", "onMonthChange: (month: Date)")
        .replace("labelDayButton: (day, modifiers)", "labelDayButton: (day: Date, modifiers: Record<string, boolean>)")
        .replace("footer: (dates)", "footer: (dates: Date[] | undefined)")
        .replace("footer: (date)", "footer: (date: Date | undefined)");
      const setup = behavior ? `\n${typedBehavior}\n` : "";
      const lifecycle = behavior ? `\n  constructor() {\n    const root = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;\n    const lifecycle = new AbortController();\n    inject(DestroyRef).onDestroy(() => lifecycle.abort());\n    afterNextRender(() => setupDemo(root, lifecycle.signal));\n  }\n` : "";
      return {
        code: `import { Component, CUSTOM_ELEMENTS_SCHEMA${lifecycleImports} } from "@angular/core";\n${modules.map((path) => `import "${path}";\n`).join("")}${definitions.length ? declarations() : ""}${setup}\n@Component({\n  selector: "app-example",\n  standalone: true,\n  schemas: [CUSTOM_ELEMENTS_SCHEMA],\n  template: \`\n${indent(escaped, 4)}\n  \`,\n})\nexport class ExampleComponent {${definitions.map((name) => `\n  readonly ${name} = ${name};\n`).join("")}${lifecycle}}`,
        language: "ts",
        file: "example.component.ts",
      };
    }
    case "rails": return { code: markupWithScript, language: "erb", file: "app/views/example/index.html.erb" };
    case "django": {
      const template = markupWithScript.replace(/src="\/honestui\/([^"]+)"/g, `src="{% static 'honestui/$1' %}"`);
      const verbatim = /\{[{%#]/.test(markup);
      if (verbatim) return { code: `{% load static %}\n{% verbatim %}\n${markupWithScript}\n{% endverbatim %}`, language: "django", file: "templates/example.html" };
      return { code: !template.includes("{% static") ? markupWithScript : "{% load static %}\n" + template, language: "django", file: "templates/example.html" };
    }
    case "wordpress": return { code: markupWithScript.replaceAll('src="/honestui/', 'src="/wp-content/themes/YOUR_THEME/honestui/'), language: "html", file: "Custom HTML block" };
    case "webflow": return { code: markupWithScript.replaceAll('src="/honestui/', `src="${cdn}/`), language: "html", file: "Code Embed" };
    case "html": return { code: markupWithScript, language: "html", file: "index.html" };
  }
}

/** Ways to show an icon, logo, or vector without React. */
export function getAssetHtml(framework: HtmlFramework, collection: string, id: string) {
  const file = `svg/${collection}/${encodeURIComponent(id)}.svg`;
  const base = { wordpress: "/wp-content/themes/YOUR_THEME/honestui", webflow: cdn } as Partial<Record<HtmlFramework, string>>;
  const path = `${base[framework] ?? assetRoot}/${file}`;
  const src = framework === "django" ? `{% static 'honestui/${file}' %}` : path;
  return {
    path,
    element: `<hui-icon name="${id}"${collection === "icons" ? "" : ` set="${collection}"`}></hui-icon>`,
    image: `<img src="${src}" alt="" width="24" height="24">`,
  };
}

export type FrameworkApiEntry = { name: string; type?: string; default?: string | boolean | number; description?: string };
export type FrameworkApi = {
  tag: string;
  summary?: string;
  attributes?: FrameworkApiEntry[];
  properties?: FrameworkApiEntry[];
  methods?: FrameworkApiEntry[];
  events?: (FrameworkApiEntry & { detail?: string; cancelable?: boolean })[];
  partAttributes?: (FrameworkApiEntry & { part: string })[];
  /** The attribute, event, and event detail that hold the element's value. */
  model?: { attribute: string; event: string; detail: string; initial?: string | number | boolean | string[] };
  parts?: string[];
};

/** Reading and setting an element's value from application code. */
export function getFrameworkBinding(framework: HtmlFramework, { tag, model }: FrameworkApi): FrameworkCode | undefined {
  if (!model) return undefined;
  const { attribute, event, detail } = model;
  const initial = JSON.stringify(model.initial ?? (attribute === "open" || attribute === "checked" || attribute === "pressed" ? false : ""));
  const name = attribute.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
  switch (framework) {
    case "vue":
      return {
        code: `<script setup>\nimport { ref } from "vue";\nimport "honestui/elements";\n\nconst ${name} = ref(${initial});\n</script>\n\n<template>\n  <${tag} :${attribute}="${name}" @${event}.self="${name} = $event.detail.${detail}">\n    <!-- parts -->\n  </${tag}>\n</template>`,
        language: "vue", file: "Example.vue",
      };
    case "svelte":
      return {
        code: `<script>\n  import "honestui/elements";\n\n  let ${name} = $state(${initial});\n\n  function update(event) {\n    if (event.target === event.currentTarget) ${name} = event.detail.${detail};\n  }\n</script>\n\n<${tag} ${attribute === name ? `{${name}}` : `${attribute}={${name}}`} on${event}={update}>\n  <!-- parts -->\n</${tag}>`,
        language: "svelte", file: "Example.svelte",
      };
    case "angular": {
      const value = `${name}()`;
      return {
        code: `import { Component, CUSTOM_ELEMENTS_SCHEMA, signal } from "@angular/core";\nimport "honestui/elements";\n\n@Component({\n  selector: "app-example",\n  standalone: true,\n  schemas: [CUSTOM_ELEMENTS_SCHEMA],\n  template: \`\n    <${tag} [${name}]="${value}" (${event})="update($event)">\n      <!-- parts -->\n    </${tag}>\n  \`,\n})\nexport class ExampleComponent {\n  readonly ${name} = signal${Array.isArray(model.initial) ? "<string[]>" : ""}(${initial});\n\n  update(event: Event) {\n    if (event.target !== event.currentTarget) return;\n    this.${name}.set((event as CustomEvent).detail.${detail});\n  }\n}`,
        language: "ts", file: "example.component.ts",
      };
    }
    default: {
      const script = `const element = document.querySelector("${tag}");\n\n// Read it when a person changes it\nelement.addEventListener("${event}", (event) => {\n  if (event.target !== element) return;\n  console.log(event.detail.${detail});\n});\n\n// Set it from your code\nelement.${name} = ${initial === "false" ? "true" : initial};`;
      const file = { html: "index.html", rails: "app/views/example/index.html.erb", django: "templates/example.html", wordpress: "Theme template or Custom HTML block", webflow: "Code Embed or Footer code" }[framework];
      return { code: `<script type="module">\n${indent(script, 2)}\n</script>`, language: "html", file };
    }
  }
}
