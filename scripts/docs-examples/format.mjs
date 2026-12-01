// Turns a captured demo into markup people can read and copy: one element per
// line, icons on one line, and none of React's render artifacts.
import { parseFragment, serialize, defaultTreeAdapter as tree } from "parse5";
import { format as prettier } from "prettier";

const WIDTH = 100;
const MAX_ROWS = 120;
const inlineTags = new Set(["a", "abbr", "b", "bdi", "br", "code", "del", "em", "i", "ins", "kbd", "mark", "q", "s", "small", "span", "strong", "sub", "sup", "time", "u", "wbr", "svg"]);
const textBlocks = new Set(["button", "caption", "div", "figcaption", "h1", "h2", "h3", "h4", "h5", "h6", "label", "legend", "li", "p", "summary", "td", "th"]);
const voidTags = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const escapeText = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll(" ", "&nbsp;");
const escapeAttribute = (text) => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll(" ", "&nbsp;");
const isText = (node) => tree.isTextNode(node);
const isElement = (node) => tree.isElementNode(node);
const embeds = new Set(["hui-chart", "hui-shader", "hui-calendar-picker", "hui-color-picker-panel", "hui-kanban-list"]);

function attribute(node, name) {
  return node.attrs.find((item) => item.name === name)?.value;
}

function clean(node, keepSlots) {
  node.childNodes = node.childNodes.filter((child) => {
    if (tree.isCommentNode(child)) return false;
    return !(isElement(child) && child.tagName === "link" && attribute(child, "rel") === "preload");
  });
  for (const child of node.childNodes) {
    if (!isElement(child)) continue;
    child.attrs = child.attrs.filter(({ name, value }) => {
      if (name === "class" && !value.trim()) return false;
      if (name === "xmlns" && child.tagName === "svg") return false;
      if (name === "data-slot" && !keepSlots) return false;
      if (name === "placeholder" && child.tagName === "span") return false;
      if (name === "height" && value === "" && embeds.has(child.tagName)) return false;
      return true;
    });
    if (child.tagName !== "svg") clean(child, keepSlots);
  }
}

// These draw rows or a bar, and take the height of their content.
const contentSized = new Set(["bar-list", "category-bar", "tracker"]);

// A chart that fills its preview frame needs a height of its own on a page.
function sizeCharts(node) {
  for (const child of node.childNodes ?? []) {
    if (!isElement(child)) continue;
    if (child.tagName === "hui-chart" && attribute(child, "data-layout") === "contents" && !contentSized.has(attribute(child, "type"))) {
      const script = child.childNodes.find((item) => item.tagName === "script");
      const options = script && JSON.parse(script.childNodes.map((item) => item.value).join(""));
      const classes = (options?.className ?? "").split(/\s+/).filter(Boolean);
      const sized = classes.some((name) => /^(?:min-)?h-(?!full$)|^size-(?!full$)|^aspect-/.test(name));
      if (options && !sized) {
        const rest = classes.filter((name) => name !== "h-full" && name !== "w-full" && !/^(?:sm:|md:)?p[xy]?-[\d.]+$/.test(name));
        if (rest.length) options.className = rest.join(" ");
        else delete options.className;
        script.childNodes[0].value = JSON.stringify(options);
        child.attrs = child.attrs.filter(({ name }) => name !== "data-layout" && name !== "height");
        child.attrs.push({ name: "height", value: "360" });
      }
    }
    sizeCharts(child);
  }
}

const pairs = (node) => node.attrs.map(({ name, value, prefix }) => {
  const key = prefix ? `${prefix}:${name}` : name;
  return value === "" ? key : `${key}="${escapeAttribute(value)}"`;
});

function inline(node) {
  if (isText(node)) return escapeText(node.value.replace(/[ \t\r\n]+/g, " "));
  if (!isElement(node)) return "";
  const open = `<${[node.tagName, ...pairs(node)].join(" ")}>`;
  if (voidTags.has(node.tagName)) return open;
  if (node.tagName === "svg") {
    const body = serialize(node).replace(/\s+/g, " ").replace(/ xmlns="[^"]*"/g, "").replace(/><\/(?:path|circle|rect|line|polyline|polygon|ellipse|stop|use)>/g, " />");
    return `${open}${body}</svg>`;
  }
  return `${open}${node.childNodes.map(inline).join("")}</${node.tagName}>`;
}

function wrap(text, pad) {
  const lines = [];
  let line = "";
  // Never break inside a tag.
  for (const word of text.match(/(?:<[^>]*>|[^\s<])+/g) ?? []) {
    if (line && pad.length + line.length + word.length + 1 > WIDTH) {
      lines.push(pad + line);
      line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(pad + line);
  return lines;
}

async function print(node, depth, out, notes) {
  const pad = "  ".repeat(depth);
  if (isText(node)) {
    const text = node.value.replace(/\s+/g, " ").trim();
    if (text) out.push(...wrap(escapeText(text), pad));
    return;
  }
  if (!isElement(node)) return;
  const { tagName } = node;
  if (tagName === "svg") {
    out.push(pad + inline(node));
    return;
  }
  const attributes = pairs(node);
  const single = `<${[tagName, ...attributes].join(" ")}>`;
  const open = pad.length + single.length <= WIDTH || attributes.length < 2
    ? [pad + single]
    : [`${pad}<${tagName}`, ...attributes.map((item) => `${pad}  ${item}`), `${pad}>`];
  if (voidTags.has(tagName)) {
    out.push(...open);
    return;
  }
  const close = `</${tagName}>`;
  const text = node.childNodes.map((child) => child.value ?? "").join("");
  if (tagName === "script") {
    let body = text.trim();
    if (attribute(node, "type") === "application/json") {
      const options = JSON.parse(body);
      if (Array.isArray(options.data) && options.data.length > MAX_ROWS) {
        notes.push(`<!-- Shows ${MAX_ROWS} of ${options.data.length.toLocaleString("en-US")} rows. Pass your own rows as data. -->`);
        body = JSON.stringify({ ...options, data: options.data.slice(0, MAX_ROWS) });
      }
      body = (await prettier(body, { parser: "json", printWidth: 80 })).trim().replaceAll("<", "\\u003c");
    }
    out.push(...open, ...body.split("\n").map((line) => line && `${pad}  ${line}`), pad + close);
    return;
  }
  if (tagName === "textarea" || tagName === "pre" || /\bwhitespace-pre/.test(attribute(node, "class") ?? "")) {
    const body = tagName === "textarea" ? escapeText(text) : serialize(node);
    out.push(...open.slice(0, -1), `${open.at(-1)}${body}${close}`);
    return;
  }
  const children = node.childNodes.filter((child) => !isText(child) || child.value.trim());
  if (!children.length) {
    out.push(...open.slice(0, -1), open.at(-1) + close);
    return;
  }
  const hasText = children.some(isText);
  const allInline = children.every((child) => isText(child) || inlineTags.has(child.tagName));
  if (allInline) {
    const content = node.childNodes.map(inline).join("").trim();
    const line = `${open.at(-1)}${content}${close}`;
    if (open.length === 1 && line.length <= WIDTH) {
      out.push(line);
      return;
    }
    // An icon beside a label: the component is a flex row, so the line breaks
    // between the two add no space.
    const iconRow = children.every((child) => isText(child) || child.tagName === "svg") && children.some((child) => child.tagName === "svg");
    if (hasText && !iconRow) {
      if (textBlocks.has(tagName)) out.push(...open, ...wrap(content, `${pad}  `), pad + close);
      else out.push(...open.slice(0, -1), line);
      return;
    }
  }
  out.push(...open);
  for (const child of children) await print(child, depth + 1, out, notes);
  out.push(pad + close);
}

/**
 * @param {string} markup the captured demo
 * @param {string} name the demo's name, for readable ids
 * @param {boolean} keepSlots keep data-slot attributes a script reads
 */
export async function formatMarkup(markup, name, keepSlots = false) {
  let source = markup.replaceAll("<!-- -->", "");
  const ids = new Map();
  source = source.replace(/(?<![\w-])_?demo-[a-z0-9-]+-R_[\w]*?_(?=[\s"'&-])/g, (id) => {
    if (!ids.has(id)) ids.set(id, `${name}-${ids.size + 1}`);
    return ids.get(id);
  });
  const fragment = parseFragment(source);
  clean(fragment, keepSlots || source.includes("[data-slot"));
  sizeCharts(fragment);
  const classes = new Set();
  const collect = (node) => {
    for (const child of node.childNodes ?? []) {
      if (!isElement(child)) continue;
      (attribute(child, "class") ?? "").split(/\s+/).forEach((item) => item && !item.startsWith("hui-") && classes.add(item));
      (attribute(child, "class-name") ?? "").split(/\s+/).forEach((item) => item && classes.add(item));
      if (child.tagName === "script" && attribute(child, "type") === "application/json") {
        for (const [, value] of (child.childNodes[0]?.value ?? "").matchAll(/"className":"([^"]*)"/g)) value.split(/\s+/).forEach((item) => item && classes.add(item));
      }
      collect(child);
    }
  };
  collect(fragment);
  const out = [];
  const notes = [];
  const layout = classes.size > 0;
  for (const child of fragment.childNodes) await print(child, layout ? 1 : 0, out, notes);
  const body = layout ? ['<div class="hui-example">', ...out, "</div>"].join("\n") : out.join("\n");
  const code = [...notes, body].join("\n");
  const tags = new Set([...code.matchAll(/<(hui-[a-z-]+)/g)].map(([, tag]) => tag));
  return { code, classes: [...classes], tags: [...tags] };
}
