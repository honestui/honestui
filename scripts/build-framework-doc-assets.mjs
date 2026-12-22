import { execFile } from "node:child_process";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { build } from "esbuild";
import postcss from "postcss";

const root = fileURLToPath(new URL("..", import.meta.url));
const packageRoot = path.join(root, "package", "honestui");
const cache = path.join(root, "node_modules", ".cache", "honestui-framework-docs");
const output = path.join(root, "public", "_hui-docs");
await Promise.all([mkdir(cache, { recursive: true }), mkdir(output, { recursive: true })]);
await copyFile(path.join(packageRoot, "html/generated/components.json"), path.join(cache, "components.json"));

const generate = (script, target, ...args) => promisify(execFile)(
  process.execPath,
  [path.join(packageRoot, "scripts", script), ...args],
  { cwd: packageRoot, env: { ...process.env, HUI_HTML_CACHE: cache, HUI_HTML_OUT: target } },
);
await Promise.all([
  promisify(execFile)(process.execPath, [path.join(root, "scripts/docs-examples/build.mjs")])
    .then(({ stdout }) => process.stdout.write(stdout)),
  promisify(execFile)(process.execPath, [path.join(root, "scripts/docs-examples/build-runtimes.mjs")]),
  generate("html/build-css.mjs", cache, "--quiet")
    .then(async () => {
      const source = postcss.parse(await readFile(path.join(cache, "html.min.css"), "utf8"));
      const components = source.nodes.find(node => node.name === "layer" && node.params === "components");
      if (!components) throw new Error("The HTML preview stylesheet has no component rules");
      // Parts created by the HTML elements have class names in place of
      // React's data slots. Keep their unlayered high-contrast rules too.
      const systemColors = source.nodes.filter(node => node.name === "media" && node.params.includes("forced-colors"));
      const keyframes = [];
      components.walkAtRules("keyframes", (node) => {
        keyframes.push(node.toString());
        node.remove();
      });
      // The docs already supply preflight, fonts, tokens and layout utilities.
      // Scope the portable component rules so they can share that same cascade.
      const popupTypography = `
        :is(.hui-combobox-popup, .hui-autocomplete-popup, .hui-dialog-popup, .hui-alert-dialog-popup) {
          color: var(--hui-color-foreground-base-primary);
        }
        :is(.hui-autocomplete-popup, .hui-dialog-popup, .hui-alert-dialog-popup) {
          font-size: 1rem;
          line-height: 1.5;
        }
      `;
      // Field focus shadows are utilities on the site. Keep them above the base field shadow.
      const fieldFocus = [];
      components.walkRules(/^\.hui-(?:(?:field|input)-control|number-field-group)[:[]/, rule => {
        if (!rule.selector.includes(":focus")) return;
        const shadow = rule.nodes.find(node => node.type === "decl" && node.prop === "box-shadow");
        if (shadow) fieldFocus.push(`${rule.selector}{${shadow.toString()}}`);
      });
      // The React toolbar's child resets also sit above utility borders.
      const toolbarBorders = [];
      components.walkRules(/\.hui-toolbar(?:-group)?[),>]/, rule => {
        const width = rule.nodes.find(node => node.type === "decl" && node.prop === "border-width" && node.value === "0");
        if (width) toolbarBorders.push(`${rule.selector}{${width.toString()}}`);
      });
      const inputGroupKbd = [];
      components.walkRules(/^\.hui-input-group-addon.*>kbd$/, rule => {
        const radius = rule.nodes.find(node => node.type === "decl" && node.prop === "border-radius");
        if (radius) inputGroupKbd.push(`${rule.selector}{${radius.toString()}}`);
      });
      const scoped = (rules) => `@scope ([data-framework-preview]){${rules}}`;
      const styles = `@layer components{${scoped(components.nodes.join("") + popupTypography)}}${keyframes.join("")}` +
        `@layer utilities{${scoped(fieldFocus.join("") + toolbarBorders.join("") + inputGroupKbd.join(""))}}` +
        scoped(systemColors.join(""));
      await writeFile(path.join(output, "preview.css"), styles);
    }),
  generate("html/build-embeds.mjs", output),
  generate("html/build-examples-css.mjs", output),
  build({
    absWorkingDir: packageRoot,
    entryPoints: ["src/elements.ts"],
    outfile: path.join(output, "elements.global.js"),
    bundle: true,
    minify: true,
    target: "es2022",
    platform: "browser",
    format: "iife",
    globalName: "HonestUI",
    logOverride: { "empty-import-meta": "silent" },
  }),
]);
console.log("Built framework documentation preview assets.");
