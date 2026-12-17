/**
 * Chart and shader pages are written once, with React names. These helpers turn
 * inline code, preview titles, and API rows into what the custom elements take.
 */
export type EmbedPage = "charts" | "shaders";

const chartTypes: Record<string, string> = {
  BarList: "bar-list", CategoryBar: "category-bar", ContributionGraph: "contribution-graph",
  Heatmap: "heatmap", Sparkline: "sparkline", Tracker: "tracker", Treemap: "treemap",
  BoxPlot: "box-plot",
  ChoroplethMap: "choropleth-map",
  Histogram: "histogram",
  NetworkGraph: "network-graph",
  RangeBarChart: "range-bar",
  ViolinPlot: "violin-plot",
};

function chartType(name: string) {
  return chartTypes[name] ?? (/^[A-Z]\w+Chart$/.test(name) ? name.slice(0, -5).toLowerCase() : undefined);
}

/** Callbacks the chart element can send as events. Keep in step with chartEvents in embeds/chart.tsx. */
export const chartCallbackEvents: Record<string, string> = {
  onSelectionChange: "chart-selection-change",
  onStageClick: "chart-stage-click",
  onBlockClick: "chart-block-click",
  onDayClick: "chart-day-click",
  onPointClick: "chart-point-click",
  onValueChange: "chart-value-change",
  onCellClick: "chart-cell-click",
  onChange: "chart-range-change",
};

const kebab = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
const shaderTag = (name: string) => name === "DitherShader" ? "dither" : name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

const expression = String.raw`\{((?:[^{}]|\{[^{}]*\})*)\}`;
const attribute = new RegExp(`([a-zA-Z]\\w*)(?:=(?:"([^"]*)"|'([^']*)'|${expression}))?`, "g");
const setting = new RegExp(`^([a-z]\\w*)=(?:"([^"]*)"|'([^']*)'|${expression})(\\s.*)?$`);

function jsonValue(double?: string, single?: string, code?: string) {
  const text = double ?? single;
  if (text !== undefined) return JSON.stringify(text);
  return code === undefined ? "true" : code.trim().startsWith("{") ? quoteKeys(code.trim()) : code.trim();
}

/** Text inside backticks, or a preview title. */
export function embedCode(text: string, embed: EmbedPage): string {
  const tag = /^<([A-Z]\w*)(?:\.(\w+))?((?:\s[^<>]*?)?)\s*\/?>([\s\S]*)$/.exec(text);
  if (tag) {
    const [, root, part, source, rest] = tag;
    if (embed === "shaders") return `<hui-shader name="${shaderTag(root)}">${rest}`;
    const options = [...source.matchAll(attribute)]
      .map(([, name, double, single, code]) => `"${name}": ${jsonValue(double, single, code)}`).join(", ");
    const type = part ? undefined : chartType(root);
    if (type) return (options || `type="${type}"`) + rest;
    return (options ? `{ "part": "${part ?? root}", ${options} }` : part ?? root) + rest;
  }
  const match = setting.exec(text);
  if (match && !/^(?:class|role|id|height)$/.test(match[1])) {
    const [, name, double, single, code, rest = ""] = match;
    return embed === "shaders"
      ? `${kebab(name)}="${double ?? single ?? code.trim()}"${rest}`
      : `"${name}": ${jsonValue(double, single, code)}${rest}`;
  }
  if (embed === "shaders") return /^[a-z]+(?:[A-Z][a-z0-9]*)+$/.test(text) && !/^on[A-Z]/.test(text) ? kebab(text) : text;
  const member = /^([A-Z]\w*)\.([A-Z]\w*)$/.exec(text);
  if (member && chartType(member[1])) return member[2];
  return chartType(text) ? `type="${chartType(text)}"` : text;
}

function quoteKeys(object: string) {
  return object.replace(/([{,]\s*)([a-zA-Z]\w*)(?=\s*[:}])/g, '$1"$2"');
}

export function embedHeading(text: string, embed: EmbedPage): string {
  if (embed !== "charts") return text;
  const type = chartType(text);
  if (type) return `<hui-chart type="${type}">`;
  const parts = text.split(", ");
  if (parts.every((part) => /^[A-Z]\w+\.[A-Z]\w+$/.test(part))) return [...new Set(parts.map((part) => part.split(".")[1]))].join(", ");
  return text.replace(/\b(\w+?)Chart\b/g, (_, name: string) => `${name} chart`);
}

const objectTypes = /^(?:ChartConfig|DataStatusText|\w*HonestyText|GrainientFillOptions|Record(?:<|&lt;).*)$/;

export type EmbedRow = { name: string; type?: string; note?: string; link?: string };

/** An API row for the custom element, or null when it has no such option. */
export function embedRow(name: string, type: string | undefined, embed: EmbedPage): EmbedRow | null {
  if (/^(?:className|glowClassName|style|ref)$/.test(name)) return null;
  if (name === "children") return embed === "charts"
    ? { name: "parts", type: "object[]" }
    : { name: "content", type: "HTML inside the element" };
  if (/^on[A-Z]/.test(name)) {
    const event = embed === "charts" ? chartCallbackEvents[name] : undefined;
    return event
      ? { name, type: "event", note: `Add \`"events": ["${name}"]\` beside these options and listen for \`${event}\`. \`event.detail\` is the value.` }
      : { name, type: "function", note: "Set it with the `options` property." };
  }
  if (embed === "charts" && (name === "formatLabel" || name === "formatter" || name.endsWith("Formatter"))) {
    return { name, type: "formatter", link: "/docs/charts/chart-config#formatters" };
  }
  const option = embed === "shaders" ? kebab(name) : name;
  if (!type) return { name: option };
  if (/^(?:MediaStream|AnalyserNode)/.test(type)) return { name, type, note: "Set it with the `options` property." };
  const plain = objectTypes.test(type) ? "object" : type
    .replace(/\bkeyof TData & string\b/, "string").replace(/^(?:TData|TreemapNode|DistributionGroup|GanttTask|BumpRow|RangeBarRow|PairedValue|SunburstNode|WaffleItem|NetworkNode|NetworkLink|ChoroplethRegion)\[\]$/, "object[]")
    .replace(/\b(?:React\.)?ReactNode\b/g, "string").replace("React.ComponentType", "string")
    .replace(/^Partial<.*>$/, "object").replace(/^Date \| number$/, "number").replace(" | () => number", "")
    .replace(/^LegendVariant$/, "string").replace(/^BackgroundVariant$/, "string");
  return { name: option, type: plain };
}

/** The same changes for a page copied as Markdown. */
export function embedMarkdown(markdown: string, embed: EmbedPage) {
  return markdown.split(/(^```[\s\S]*?^```[ \t]*$)/m).map((part, index) => index % 2 ? part : part
    .replace(/^[ \t]*### `(\w+)`( \(required\))?\n\n(?:type: `([^`]*)`)?(.*)\n\n([\s\S]*?)(?=\n[ \t]*### |\n\n|$(?![\s\S]))/gm, (_, name: string, required = "", type: string | undefined, rest: string, description: string) => {
      const row = embedRow(name, type, embed);
      if (!row) return "";
      const meta = (row.type ? `type: \`${row.type}\`` : "") + (type ? rest : rest.trim());
      return `### \`${row.name}\`${required}\n\n${meta}\n\n${[description, row.note, row.link && `See [Formatters](${row.link}).`].filter(Boolean).join(" ")}`;
    })
    .replace(/<ApiHeading>([\s\S]*?)<\/ApiHeading>/g, (_, text: string) => `**\`${embedHeading(text, embed)}\`**`)
    .replace(/`([^`\n]+)`/g, (_, text: string) => `\`${embedCode(text, embed)}\``)).join("");
}
