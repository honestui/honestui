import path from "node:path";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
import { build } from "esbuild";
import { compile } from "svelte/compiler";

const root = fileURLToPath(new URL("../..", import.meta.url));
const out = path.join(root, "public/_hui-docs");
const runtimes = {
  vue: `import { createApp, h } from "vue";
export function render(target, markup) {
  const app = createApp({ render: () => h("div", { style: "display:contents", innerHTML: markup }) });
  app.mount(target);
  return () => app.unmount();
}`,
  svelte: `import { mount, unmount } from "svelte";
import Demo from "virtual:demo";
export function render(target, markup) {
  const app = mount(Demo, { target, props: { markup } });
  return () => unmount(app);
}`,
  angular: `import "@angular/compiler";
import { Component, createComponent, inject, provideZonelessChangeDetection } from "@angular/core";
import { DomSanitizer, createApplication } from "@angular/platform-browser";
class Demo {
  sanitizer = inject(DomSanitizer);
}
Component({ selector: "docs-demo", standalone: true, inputs: ["markup"], template: '<div style="display: contents" [innerHTML]="sanitizer.bypassSecurityTrustHtml(markup)"></div>' })(Demo);
let application;
export async function render(target, markup, signal) {
  const app = await (application ??= createApplication({ providers: [provideZonelessChangeDetection()] }));
  if (signal.aborted) return;
  const component = createComponent(Demo, { hostElement: target, environmentInjector: app.injector });
  component.setInput("markup", markup);
  app.attachView(component.hostView);
  component.changeDetectorRef.detectChanges();
  return () => component.destroy();
}`,
};

const component = compile(await readFile(new URL("./preview.svelte", import.meta.url), "utf8"), { filename: "preview.svelte" });
await Promise.all(Object.entries(runtimes).map(([name, contents]) => build({
  absWorkingDir: root, stdin: { contents, resolveDir: root },
  outfile: path.join(out, "frameworks", `${name}.js`), bundle: true, minify: true, format: "esm", target: "es2022",
  define: { "process.env.NODE_ENV": '"production"', ngDevMode: "false", __VUE_OPTIONS_API__: "true", __VUE_PROD_DEVTOOLS__: "false", __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: "false" },
  plugins: [{
    name: "svelte-preview",
    setup(builder) {
      builder.onResolve({ filter: /^virtual:demo$/ }, () => ({ path: "demo", namespace: "preview" }));
      builder.onLoad({ filter: /.*/, namespace: "preview" }, () => ({ contents: component.js.code, resolveDir: root }));
    },
  }],
})));

