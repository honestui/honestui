// Compiles every generated docs example with the framework it is written for.
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";
import ts from "typescript";
import { parse, compileScript, compileTemplate } from "vue/compiler-sfc";
import { compile } from "svelte/compiler";
import { parseTemplate } from "@angular/compiler";

const root = fileURLToPath(new URL("..", import.meta.url));
const outfile = path.join(root, "node_modules/.cache/honestui-framework-docs/docs-frameworks.mjs");
await build({ entryPoints: [path.join(root, "lib/docs-frameworks.ts")], outfile, format: "esm", platform: "node" });
const { docsFrameworks, getFrameworkExample } = await import(`${pathToFileURL(outfile).href}?${Date.now()}`);
const demos = JSON.parse(await readFile(path.join(root, "public/_hui-docs/examples.json"), "utf8"));
const examplesCss = await readFile(path.join(root, "public/_hui-docs/html.examples.embed.css"), "utf8");

const failures = [];
// Ensure a skipped conversion cannot silently fall back to a React preview.
// Shader playgrounds generate code from their live controls at runtime.
const docs = path.join(root, "content/docs");
for (const file of await readdir(docs, { recursive: true })) {
  if (!file.endsWith(".mdx")) continue;
  const source = await readFile(path.join(docs, file), "utf8");
  for (const [tag, name] of source.matchAll(/<ComponentPreview\b[\s\S]*?\bname="([a-z0-9-]+)"[\s\S]*?\/>/g)) {
    if (file.startsWith("shaders/") && /\bplayground\b/.test(tag)) continue;
    if (!Object.hasOwn(demos, name)) failures.push(`${file}: missing framework example for ${name}`);
  }
}
const angular = new Map();
let count = 0;
for (const [name, demo] of Object.entries(demos)) {
  for (const { id } of docsFrameworks) {
    if (id === "react") continue;
    const { code } = getFrameworkExample(id, demo.code, {
      embed: demo.embed, module: demo.modules, behavior: demo.behavior?.source, behaviorTypeScript: demo.behavior?.typescript,
    });
    count++;
    const fail = (message) => failures.push(`${name} (${id}): ${String(message).split("\n").slice(0, 3).join(" ")}`);
    try {
      if (id === "vue") {
        const { descriptor, errors } = parse(code);
        errors.forEach(fail);
        if (errors.length) continue;
        compileScript(descriptor, { id: name });
        const result = compileTemplate({
          source: descriptor.template.content, filename: `${name}.vue`, id: name,
          compilerOptions: { isCustomElement: (tag) => tag.startsWith("hui-") },
        });
        result.errors.forEach((error) => fail(error.message ?? error));
      } else if (id === "svelte") {
        compile(code, { filename: `${name}.svelte` });
      } else if (id === "angular") {
        const source = ts.createSourceFile(`${name}.ts`, code, ts.ScriptTarget.Latest, true);
        source.parseDiagnostics.forEach((item) => fail(ts.flattenDiagnosticMessageText(item.messageText, " ")));
        let template;
        const visit = (node) => {
          if (ts.isPropertyAssignment(node) && node.name.getText() === "template" && ts.isNoSubstitutionTemplateLiteral(node.initializer)) template = node.initializer.text;
          ts.forEachChild(node, visit);
        };
        visit(source);
        if (template === undefined) fail("no template");
        else parseTemplate(template, `${name}.html`, {}).errors?.forEach((error) => fail(error.msg));
        angular.set(path.join(root, `node_modules/.cache/honestui-framework-docs/angular/${name}.ts`), code);
      } else {
        if (/<%/.test(code) && id === "rails") fail("contains ERB tags");
        if (id === "django" && /\{[{#]/.test(code) && !code.includes("{% verbatim %}")) fail("contains Django syntax");
        if (id === "webflow" && code.length > 50_000) fail(`${code.length} characters is over the Code Embed limit`);
      }
    } catch (error) {
      fail(error.message);
    }
  }
  for (const [, value] of demo.code.matchAll(/class="([^"]*)"/g)) {
    for (const item of value.replaceAll("&amp;", "&").replaceAll("&quot;", '"').split(/\s+/)) {
      if (!item || /^(?:hui-|group|peer)/.test(item)) continue;
      const selector = `.${item.replace(/[^\w-]/g, "\\$&")}`.replace(/^\.(\d)/, (_, digit) => `.\\3${digit} `);
      if (!examplesCss.includes(selector) && !/^[a-z-]+__|^shadow-none$/.test(item)) failures.push(`${name}: html.examples.css has no rule for ${item}`);
    }
  }
}

// The Angular examples are TypeScript, so they also have to type-check.
const options = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, strict: true, noEmit: true, skipLibCheck: true, experimentalDecorators: true, lib: ["lib.es2022.d.ts", "lib.dom.d.ts", "lib.dom.iterable.d.ts"], types: [], allowImportingTsExtensions: true, paths: { "honestui/elements": ["./package/honestui/src/elements.ts"], "honestui/elements/charts": ["./package/honestui/src/embeds/chart.tsx"], "honestui/elements/shaders": ["./package/honestui/src/embeds/shader.tsx"], "honestui/elements/*": ["./package/honestui/src/elements/*", "./package/honestui/src/embeds/*"] }, baseUrl: root, jsx: ts.JsxEmit.ReactJSX };
const host = ts.createCompilerHost(options);
const { getSourceFile, fileExists, readFile: read } = host;
host.getSourceFile = (file, ...rest) => angular.has(file) ? ts.createSourceFile(file, angular.get(file), ts.ScriptTarget.ES2022, true) : getSourceFile.call(host, file, ...rest);
host.fileExists = (file) => angular.has(file) || fileExists.call(host, file);
host.readFile = (file) => angular.get(file) ?? read.call(host, file);
const program = ts.createProgram([...angular.keys()], options, host);
for (const file of angular.keys()) {
  for (const item of program.getSemanticDiagnostics(program.getSourceFile(file))) {
    const { line } = item.file.getLineAndCharacterOfPosition(item.start);
    failures.push(`${path.basename(file, ".ts")} (angular): line ${line + 1}: ${ts.flattenDiagnosticMessageText(item.messageText, " ")}`);
  }
}
if (failures.length) {
  console.error(failures.join("\n"));
  console.error(`${failures.length} problems in ${count} examples.`);
  process.exit(1);
}
console.log(`Compiled ${count} examples for ${docsFrameworks.length - 1} frameworks.`);
