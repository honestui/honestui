// Run from the repository root. Check the actual public React components, not just path strings.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";

const styles = ["duotone", "sharp", "pixel", "broken", "bubble", "stencil"];
const mod = {};
const bundle = buildSync({
  stdin: {
    contents: `export * from './package/honestui/src/icons'; export { ICON_CATEGORIES } from './globals/constants/icon-categories';`,
    resolveDir: process.cwd(),
  },
  platform: "node",
  format: "cjs",
  packages: "external",
  write: false,
  bundle: true,
});
new Function("module", "require", bundle.outputFiles[0].text)(
  mod,
  createRequire(import.meta.url),
);
const icons = mod.exports;
const families = new Map();
const registry = [];
for (const { sourceKey, count } of icons.ICON_CATEGORIES) {
  const group = icons.allIcons[sourceKey];
  assert.equal(Object.keys(group).length, count, sourceKey);
  for (const [name, { Component, metadata }] of Object.entries(group)) {
    const { baseId, variant, id } = metadata;
    if (!families.has(baseId)) families.set(baseId, new Map());
    const family = families.get(baseId);
    assert(!family.has(variant), name);
    assert.equal(icons[name], Component, name);
    assert.equal(icons[`${name}Metadata`], metadata, name);
    family.set(variant, { name, Component });
    if (!styles.includes(variant)) continue;
    const file = `package/honestui/registry/default/logos/${sourceKey}/${id}.svg`;
    const authored = existsSync(
      `package/honestui/src/assets/icons/${sourceKey}/${id}.tsx`,
    );
    if (authored)
      registry.push({ name, Component, svg: readFileSync(file, "utf8") });
  }
}
console.log(`${families.size} families, ${styles.length} styles`);
const drawings = [];
for (const [id, family] of families) {
  assert.equal(family.size, 10, id);
  for (const variant of styles) {
    const { name, Component } = family.get(variant);
    drawings.push({ name, Component, id, variant });
  }
}

// Keep an outer gutter so clipped tips are visible. Sample batches to avoid
// starting a separate SVG renderer for every small icon.
async function raster(batch, size, source = false) {
  const pitch = size + 8;
  const width = pitch * 12;
  const height = pitch * Math.ceil(batch.length / 12);
  const tiles = batch.map(({ Component, svg, name }, i) => {
    const markup = source
      ? svg
      : renderToStaticMarkup(createElement(Component, { size }));
    assert.match(markup, /viewBox="0 0 24 24"/, name);
    assert.doesNotMatch(markup, /NaN|Infinity|undefined/, name);
    return markup.replace(/^<svg[^>]*>/, (tag) =>
      tag
        .replace(/ (width|height)="[^"]+"/g, "")
        .replace(
          "<svg ",
          `<svg overflow="visible" width="${size}" height="${size}" x="${4 + (i % 12) * pitch}" y="${4 + Math.floor(i / 12) * pitch}" `,
        ),
    );
  });
  const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${tiles.join("")}</svg>`;
  const data = await sharp(Buffer.from(sheet))
    .ensureAlpha()
    .extractChannel(3)
    .raw()
    .toBuffer();
  return batch.map((_, i) => {
    const tile = Buffer.alloc(pitch * pitch);
    for (let y = 0; y < pitch; y++) {
      const start = (Math.floor(i / 12) * pitch + y) * width + (i % 12) * pitch;
      data.copy(tile, y * pitch, start, start + pitch);
    }
    return tile;
  });
}

const samples = new Set(process.argv.slice(2));
function thumbnail(tile, size) {
  const lines = [];
  for (let y = 4; y < size + 4; y += 2) {
    let line = "";
    for (let x = 4; x < size + 4; x++) {
      const i = y * (size + 8) + x;
      line += " ▄▀█"[
        Number(tile[i] >= 100) * 2 + Number(tile[i + size + 8] >= 100)
      ];
    }
    lines.push(line);
  }
  return lines;
}
const defects = new Map();
function flag(reason, name) {
  if (!defects.has(reason)) defects.set(reason, []);
  defects.get(reason).push(name);
}
for (const size of [12, 16, 20, 24, 32, 48]) {
  const pitch = size + 8;
  const original = await raster(registry, size, true);
  const published = await raster(registry, size);
  published.forEach((tile, i) =>
    assert(tile.equals(original[i]), registry[i].name),
  );
  const ink = [];
  for (let offset = 0; offset < drawings.length; offset += 120) {
    const batch = drawings.slice(offset, offset + 120);
    const tiles = await raster(batch, size);
    const seen = new Set();
    tiles.forEach((tile, i) => {
      const { name, id } = batch[i];
      if (i % styles.length === 0) {
        seen.clear();
        if (
          size === 16 &&
          (samples.has(id) ||
            (samples.has("authored") &&
              registry.some((item) => item.name === name)))
        ) {
          const row = tiles
            .slice(i, i + styles.length)
            .map((t) => thumbnail(t, size));
          console.log(
            id +
              "\n" +
              row[0]
                .map((_, y) => row.map((col) => col[y]).join("  "))
                .join("\n"),
          );
        }
      }
      const key = tile.toString("base64");
      if (seen.has(key)) flag(`${size}px identical`, name);
      seen.add(key);
      let area = 0,
        spill = 0;
      for (let j = 0; j < tile.length; j++) {
        const x = j % pitch,
          y = Math.floor(j / pitch);
        if (x < 4 || y < 4 || x >= size + 4 || y >= size + 4) spill += tile[j];
        else area += tile[j];
      }
      if (spill > 64) flag(`${size}px clipped`, name);
      if (area < 180 || !tile.some((v) => v > 90))
        flag(`${size}px faint`, name);
      ink.push({ name, area: Math.round(area / 255) });
    });
  }
  ink.sort((a, b) => b.area - a.area);
  console.log(
    `${size}px: ${ink.length} renders, ${registry.length} SVG comparisons. Densest:`,
    ink
      .slice(0, 5)
      .map((x) => `${x.name}:${x.area}`)
      .join(" "),
  );
}
for (const [label, names] of defects)
  console.error(label, names.length, names.slice(0, 12).join(", "));
if (defects.size) process.exitCode = 1;
