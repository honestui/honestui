// next start can read the checkout even when a deployed function cannot.
// Verify the source files that actually ship with each registry reader.
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

async function collect(directory) {
  const sources = [];
  const entries = await readdir(directory, { withFileTypes: true, recursive: true });
  for (const entry of entries) {
    if (entry.isFile() && /\.(?:tsx?|css|json|md)$|^LICENSE$/.test(entry.name)) {
      sources.push(path.resolve(entry.parentPath, entry.name));
    }
  }
  return sources;
}

const sources = [];
for (const folder of ["ui", "animated", "blocks", "examples", "marketing", "product", "saas", "shaders"]) {
  sources.push(...await collect(`registry/default/${folder}`));
}
for (const folder of ["lib", "lib/hooks"]) {
  for (const file of await readdir(folder)) {
    if (/\.(?:tsx?|css)$/.test(file)) sources.push(path.resolve(folder, file));
  }
}

for (const route of ["api/v1/[...path]", "mcp", "r/[...path]"]) {
  const required = route === "r/[...path]" ? [...sources, ...await collect("registry/honest-ai")] : sources;
  const directory = path.resolve(".next/server/app", route);
  const manifest = JSON.parse(await readFile(path.join(directory, "route.js.nft.json"), "utf8"));
  const traced = new Set(manifest.files.map((file) => path.resolve(directory, file)));
  const missing = required.filter((file) => !traced.has(file));
  if (missing.length) {
    console.error(`/${route} is missing ${missing.length} registry files in its production trace:`);
    for (const file of missing.slice(0, 10)) console.error(path.relative(process.cwd(), file));
    process.exitCode = 1;
  } else {
    console.log(`Verified ${required.length} registry files for /${route}.`);
  }
}
