// Every React code block in a guide that other frameworks can read needs a
// version for them, and every custom element needs a described API.
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const docs = path.join(root, "content/docs");
const reactOnly = /^(?:product|animated|ai|marketing|examples)(?:\/|\.mdx$)/;
const generated = /^(?:installation|usage|api reference|before you start|1\. initialize honest ui|2\. add your first component|3\. use the component|add more components|install without the cli|change one component|change one instance)$/i;
const failures = [];

const files = (await readdir(docs, { recursive: true })).filter((file) => file.endsWith(".mdx") && !reactOnly.test(file));
for (const file of files) {
  const source = (await readFile(path.join(docs, file), "utf8"))
    .replace(/<ForReact>[\s\S]*?<\/ForReact>/g, "")
    .replace(/<FrameworkSection section="react-code">[\s\S]*?<\/FrameworkSection>/g, "");
  // The icon catalog has its own page; its MDX is only the React Markdown copy.
  if (["icons/index.mdx", "changelog.mdx", "contributing.mdx", "developers.mdx", "figma.mdx"].includes(file)) continue;
  for (const section of source.split(/^(?=#{2,6} )/m)) {
    const heading = section.match(/^#{2,6} (.+)/)?.[1].trim() ?? "";
    if (generated.test(heading)) continue;
    if (/^```(?:tsx|jsx)\b/m.test(section) && !/^```\w+ .*\bportable\b/m.test(section) && !section.includes("<ForHtml")) {
      failures.push(`${file}: "${heading}" has a React code block and no "portable" version`);
    }
  }
}

const api = path.join(root, "package/honestui/html/api");
const { elements } = JSON.parse(await readFile(path.join(api, "elements.json"), "utf8"));
for (const element of elements) {
  if (!element.api) { failures.push(`${element.tag}: no API file in elements.json`); continue; }
  const entry = JSON.parse(await readFile(path.join(api, element.api), "utf8"));
  if (entry.tag !== element.tag) failures.push(`${element.api}: describes ${entry.tag}, expected ${element.tag}`);
  if (!entry.summary) failures.push(`${element.api}: no summary`);
  for (const group of ["attributes", "properties", "methods", "events", "partAttributes"]) {
    for (const item of entry[group] ?? []) if (!item.name || !item.description) failures.push(`${element.api}: ${group} "${item.name}" has no description`);
  }
  const source = await readFile(path.join(root, "package/honestui/src/elements", `${element.module}.ts`), "utf8").catch(() => undefined);
  if (source === undefined) failures.push(`${element.tag}: no module ${element.module}`);
}

if (failures.length) { console.error(failures.join("\n")); process.exit(1); }
console.log(`Checked ${files.length} guides and ${elements.length} elements for every framework.`);
