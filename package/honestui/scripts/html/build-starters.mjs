import { cp, mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { packageRoot } from "./model.mjs"

const source = path.join(packageRoot, "html")
const output = path.join(packageRoot, "dist", "html-starters")
const { example } = JSON.parse(await readFile(path.join(source, "api", "tabs.json"), "utf8"))
const pkg = JSON.parse(await readFile(path.join(packageRoot, "package.json"), "utf8"))
const cdn = `https://cdn.jsdelivr.net/npm/honestui@${pkg.version}/dist`
const indent = (text, spaces) => text.split("\n").map(line => `${" ".repeat(spaces)}${line}`).join("\n")
const markup = `<button type="button" class="hui-button" data-variant="outline">Save</button>\n${example}`
const staticAssets = (base) =>
  `<link rel="stylesheet" href="${base}/html.embed.min.css">\n<script defer src="${base}/elements.global.js"></script>`

await mkdir(output, { recursive: true })
await Promise.all([
  cp(path.join(source, "api"), path.join(packageRoot, "dist", "html-api"), { recursive: true }),
  cp(path.join(source, "generated", "markup"), path.join(output, "markup"), { recursive: true }),
])

const files = {
  "playground/reference.html": (await readFile(path.join(source, "playground", "reference.html"), "utf8")).replaceAll("../../dist/", "../../"),
  "playground/components.html": (await readFile(path.join(source, "playground", "components.html"), "utf8")).replaceAll("../../dist/", "../../"),
  "playground/embeds.html": (await readFile(path.join(source, "playground", "embeds.html"), "utf8")).replaceAll("../../dist/", "../../"),
  "index.html": `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Honest UI HTML starter</title>
${indent(staticAssets(".."), 2)}
</head>
<body>
${indent(markup, 2)}
</body>
</html>
`,
  "vue/vite.config.ts": `import { defineConfig } from "vite"
import vue from "@vitejs/plugin-vue"

export default defineConfig({
  plugins: [vue({
    template: { compilerOptions: { isCustomElement: tag => tag.startsWith("hui-") } },
  })],
})
`,
  "vue/Example.vue": `<script setup lang="ts">
import "honestui/html.css"
import "honestui/elements/tabs"
import { ref } from "vue"

const tab = ref("account")
function select(event: Event) {
  tab.value = (event as CustomEvent<{ value: string }>).detail.value
}
</script>

<template>
${indent(markup.replace('value="account">', ':value="tab" @change="select">'), 2)}
  <p>Selected tab: {{ tab }}</p>
</template>
`,
  "svelte/Example.svelte": `<script lang="ts">
  import "honestui/html.css"
  import "honestui/elements/tabs"

  let tab = $state("account")
  function select(event: Event) {
    tab = (event as CustomEvent<{ value: string }>).detail.value
  }
</script>

${markup.replace('value="account">', 'value={tab} onchange={select}>')}
<p>Selected tab: {tab}</p>
`,
  "angular/example.component.ts": `import { Component, CUSTOM_ELEMENTS_SCHEMA, signal } from "@angular/core"
import "honestui/elements/tabs"

@Component({
  selector: "app-honestui-example",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: \`
${indent(markup.replace('value="account">', '[attr.value]="tab()" (change)="select($event)">'), 4)}
    <p>Selected tab: {{ tab() }}</p>
  \`,
})
export class HonestUiExampleComponent {
  readonly tab = signal("account")
  select(event: Event) {
    this.tab.set((event as CustomEvent<{ value: string }>).detail.value)
  }
}
`,
  "rails/_honestui.html.erb": `<%= stylesheet_link_tag "/honestui/html.embed.min.css" %>
<%= javascript_include_tag "/honestui/elements.global.js", defer: true %>
`,
  "rails/example.html.erb": `${markup}\n`,
  "django/honestui_assets.html": `{% load static %}
<link rel="stylesheet" href="{% static 'honestui/html.embed.min.css' %}">
<script defer src="{% static 'honestui/elements.global.js' %}"></script>
`,
  "django/example.html": `${markup}\n`,
  "wordpress/honestui-html.php": `<?php
/**
 * Plugin Name: Honest UI HTML
 * Description: Loads Honest UI's HTML styles and custom elements.
 * Version: ${pkg.version}
 */

if (!defined('ABSPATH')) {
    exit;
}

add_action('wp_enqueue_scripts', static function () {
    $base = plugin_dir_url(__FILE__) . 'assets/';
    wp_enqueue_style('honestui-html', $base . 'html.embed.min.css', array(), '${pkg.version}');
    wp_enqueue_script('honestui-html', $base . 'elements.global.js', array(), '${pkg.version}', true);
});
`,
  "wordpress/example.html": `${markup}\n`,
  "webflow/head.html": `<link rel="stylesheet" href="${cdn}/html.embed.min.css">\n`,
  "webflow/footer.html": `<script defer src="${cdn}/elements.global.js"></script>\n`,
  "webflow/embed.html": `${markup}\n`,
}

for (const [file, content] of Object.entries(files)) {
  const destination = path.join(output, file)
  await mkdir(path.dirname(destination), { recursive: true })
  await writeFile(destination, content)
}
for (const [catalog, file] of [["charts", "chart-types.json"], ["shaders", "shader-names.json"]]) {
  const source = await readFile(path.join(packageRoot, "src", "embeds", `${catalog}.ts`), "utf8")
  const names = [...source.matchAll(/^  "([a-z-]+)": \(\) => import\("([^"]+)"\)\.then\(module => module\.(\w+)\),$/gm)]
  const entries = await Promise.all(names.map(async ([, type, importPath, symbol]) => {
    const componentPath = path.resolve(packageRoot, "src", "embeds", `${importPath}.tsx`)
    const component = await readFile(componentPath, "utf8")
    if (catalog === "shaders") return type
    const parts = [...component.matchAll(new RegExp(`^${symbol}\\.([A-Z]\\w+) = `, "gm"))].map(([, part]) => part)
    return { type, parts }
  }))
  await writeFile(path.join(packageRoot, "dist", "html-api", file), `${JSON.stringify(entries, null, 2)}\n`)
}
console.log(`Built ${Object.keys(files).length} HTML starter files.`)
