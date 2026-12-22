import { catalog } from "../../package/honestui/scripts/html/catalog.mjs";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { build } from "esbuild";
import ts from "typescript";
import { formatMarkup } from "./format.mjs";
import { behaviors } from "./behaviors.mjs";
import { toastExample } from "./toast-example.mjs";
import { createElement } from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";

const root = fileURLToPath(new URL("../..", import.meta.url));
const runtime = path.join(root, "scripts/docs-examples/markup.mjs");
const modules = ["__index__", "chart-index", "shader-index"];
const source = async (file) => readFile(path.join(root, file), "utf8");
const api = JSON.parse(await source("package/honestui/html/api/elements.json"));
const elements = api.elements.map(({ tag }) => tag.slice(4));
const references = JSON.parse(await source("package/honestui/html/generated/components.json")).components;
const available = [...new Set(references.flatMap(({ parts }) => parts.map(({ name }) => name)))];
const charts = Object.fromEntries([...(await source("package/honestui/src/embeds/charts.ts")).matchAll(/"([a-z-]+)": .*\.then\(module => module\.(\w+)\)/g)]
  .map(([, slug, symbol]) => [symbol, slug]));
const shaderSource = await source("package/honestui/src/embeds/shaders.ts");
const shaders = Object.fromEntries([...shaderSource.matchAll(/"([a-z-]+)": \(\) => import\("[^"]+\/([^/"]+)"\)/g)].map(([, slug, file]) => [file, slug]));
const shaderSymbols = Object.fromEntries([...(await source("package/honestui/src/shaders.ts"))
  .matchAll(/export { default as (\w+)(?:,[^}]*)? } from "[^"]+\/([^/"]+)"/g)]
  .flatMap(([, symbol, file]) => shaders[file] ? [[symbol, shaders[file]]] : []));
const chartParts = {};
for (const [name, slug] of Object.entries(charts)) {
  const file = name.endsWith("Chart") ? `${slug}-chart` : slug;
  const contents = await source(`registry/default/charts/${file}.tsx`);
  chartParts[name] = [...contents.matchAll(new RegExp(`^${name}\\.([A-Z]\\w+) = `, "gm"))].map(([, part]) => part);
}
const partNames = new Set(Object.values(chartParts).flat());
const waterfall = ts.createSourceFile("waterfall-chart.tsx", await source("registry/default/charts/waterfall-chart.tsx"), ts.ScriptTarget.Latest, true);
const waterfallHelper = waterfall.statements.find(node => ts.isFunctionDeclaration(node) && node.name?.text === "computeWaterfall");
if (!waterfallHelper) throw new Error("Waterfall chart is missing computeWaterfall");
const waterfallSource = ts.transpileModule(waterfallHelper.getText(waterfall), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ESNext },
}).outputText;
const chartHelpers = new Map([["@/registry/default/charts/waterfall-chart", new Map([["computeWaterfall", waterfallSource]])]]);

const simpleImports = new Set(["react", "react/jsx-runtime", "honestui/icons", "honestui/logos", "honestui/vectors", "honestui/charts", "@/lib/utils", "next/link", "@base-ui/react/autocomplete", "zod"]);
const uiImport = /^@\/registry\/default\/ui\/([^/]+)$/;
const chartImport = /^@\/registry\/default\/(?:charts|ui\/charts)\/([^/]+)$/;
const shaderImport = /^@\/registry\/default\/shaders\/([^/]+)$/;

const registry = new Map();
for (const mod of modules) {
  const text = await source(`registry/${mod}.tsx`);
  const imports = new Map([...text.matchAll(/^import\s+(\w+|\{\s*\w+\s+as\s+\w+\s*\})\s+from\s+"\.\/(default\/examples\/[^"]+)"/gm)].map(([, clause, file]) => {
    const names = clause.match(/\w+/g);
    return [names.at(-1), { file: `registry/${file}.tsx`, exportName: names.length === 1 ? "default" : names[0] }];
  }));
  for (const [, name, symbol] of text.matchAll(/"([^"]+)":\s*\{\s*component:\s*(\w+)/g)) {
    if (imports.has(symbol)) registry.set(name, imports.get(symbol));
  }
}

const imports = new Map();
const adapters = new Map();
const entries = [];
const rewritten = new Map();
const staticExamples = new Set(["logo-usage", "vector-usage", "theme-token-card", "theme-type-scale"]);
const controlledEvents = /^on(?:Click|Submit|Input|Change|PointerDown|KeyDown|InputValueChange|ValueChange|CheckedChange|Select)$/;
function hasControlledEvents(ast) {
  const visit = node => (ts.isJsxAttribute(node) && controlledEvents.test(node.name.getText(ast))) || ts.forEachChild(node, visit);
  return visit(ast);
}
for (const [name, entry] of registry) {
  let code = await source(entry.file);
  const ast = ts.createSourceFile(entry.file, code, ts.ScriptTarget.Latest, true);
  const record = { name, ...entry, embed: undefined, interactive: false };
  const fileImports = [];
  let allowed = true;
  for (const node of ast.statements) {
    if (!ts.isImportDeclaration(node) || !ts.isStringLiteral(node.moduleSpecifier) || node.importClause?.isTypeOnly) continue;
    const key = node.moduleSpecifier.text;
    const ui = key.match(uiImport)?.[1];
    const isChart = key === "honestui/charts" || chartImport.test(key);
    const shader = key.match(shaderImport)?.[1];
    const isShader = Boolean(shader) || key === "honestui/shaders";
    if (ui && (!references.some(({ name }) => name === ui) && !elements.includes(ui) && !["density", "form", "kanban-list"].includes(ui))) { allowed = false; break; }
    if (shader && !Object.hasOwn(shaders, shader)) { allowed = false; break; }
    if (!ui && !isChart && !isShader && !simpleImports.has(key)) { allowed = false; break; }
    const bindings = node.importClause?.namedBindings;
    const names = bindings && ts.isNamedImports(bindings) ? bindings.elements.filter(part => !part.isTypeOnly).map(part => part.propertyName?.text ?? part.name.text) : [];
    if (isChart && names.some(symbol => !charts[symbol] && !partNames.has(symbol) && !chartHelpers.get(key)?.has(symbol))) { allowed = false; break; }
    if (isShader && !shader && names.some(symbol => !shaderSymbols[symbol])) { allowed = false; break; }
    if (ui || isChart || isShader || key === "@/lib/utils") {
      fileImports.push({ key, ui, isChart, isShader, shader, names, defaultImport: Boolean(node.importClause?.name) });
    }
    if (ui && ui !== "color-picker") record.interactive ||= elements.includes(ui) || ui === "resizable";
    if (isChart || isShader) record.embed = isChart ? "charts" : "shaders";
    if (ui === "calendar") record.embed = "calendar-picker";
    if (ui === "color-picker") record.embed = "color-picker-panel";
    if (ui === "kanban-list") record.embed = ui;
    if (ui === "toast" && names.includes("toastManager")) record.embed = "toast-panel";
  }
  if (!allowed || (!staticExamples.has(name) && !fileImports.some(({ ui, isChart, isShader }) => ui || isChart || isShader))) {
    if (process.env.HUI_DOCS_AUDIT) console.log(name + "\timports");
    continue;
  }
  const behavior = behaviors[name];
  const toast = record.embed === "toast-panel" ? await toastExample(ast, entry.exportName) : undefined;
  if (toast) {
    code = toast.markup;
    rewritten.set(path.join(root, entry.file), code);
  }
  const nativeHandlers = ({
    "tabs-demo": ["onCheckedChange"],
    "checkbox-group-parent": ["onValueChange"],
    "checkbox-group-nested-parent": ["onValueChange"],
    "calendar-demo": ["onSelect"],
    "calendar-dropdown": ["onSelect"],
    "context-menu-view-options": ["onCheckedChange", "onValueChange"],
    "menu-checkbox": ["onCheckedChange"],
    "menu-demo": ["onCheckedChange", "onValueChange"],
    "menu-radio-group": ["onValueChange"],
    "menubar-demo": ["onCheckedChange", "onValueChange"],
    "toolbar-density-controls": ["onCheckedChange"],
  })[name] ?? [];
  if (behavior || nativeHandlers.length) {
    const attributes = [];
    const visit = (node) => {
      if (ts.isJsxAttribute(node) && [...nativeHandlers, ...(behavior?.handlers ?? [])].includes(node.name.getText(ast))) attributes.push(node);
      ts.forEachChild(node, visit);
    };
    visit(ast);
    for (const node of attributes.reverse()) {
      let replacement = "";
      const handler = node.name.getText(ast);
      if (behavior?.chartEvent === handler) replacement = `chartEvent="${handler}"`;
      if (behavior?.status && ts.isJsxExpression(node.initializer)) {
        const action = node.initializer.expression;
        if (action && ts.isArrowFunction(action) && ts.isCallExpression(action.body) &&
          action.body.arguments[0] && ts.isStringLiteral(action.body.arguments[0])) {
          replacement = `data-demo-status={${JSON.stringify(action.body.arguments[0].text)}}`;
        } else if (action && ts.isArrowFunction(action) && ts.isCallExpression(action.body) &&
          action.body.arguments[0] && ts.isTemplateExpression(action.body.arguments[0])) {
          replacement = `data-demo-status={${action.body.arguments[0].getText(ast)}}`;
        }
      }
      code = code.slice(0, node.getStart(ast)) + replacement + code.slice(node.end);
    }
    rewritten.set(path.join(root, entry.file), code);
  }
  if (["form-newsletter", "form-profile-card", "checkbox-group-form"].includes(name)) {
    code = code.replace("<Form", `<Form data-form-summary="${name}"`);
    if (name === "checkbox-group-form") code = code.replace("<CheckboxGroup", '<CheckboxGroup name="emails"');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "checkbox-group-nested-parent") {
    code = code.replace('aria-labelledby="manage-users-caption"', 'aria-labelledby="manage-users-caption" data-parent-value="manage-users"');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "form-server-error") {
    code = code.replace(/\{pending && \(\s*(<LoaderCircleIcon[^>]+>)\s*\)}/,
      '<span className="contents" data-form-spinner hidden>$1</span>');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "alert-with-icon-action") {
    code = code.replace('<span className="text-sm font-medium">', '<span data-alert-summary className="text-sm font-medium">')
      .replace('<StatusIcon aria-hidden="true" />', '<InfoIcon className="hui-alert-state-icon" data-alert-icon="review" aria-hidden="true" /><TriangleAlertIcon className="hui-alert-state-icon" data-alert-icon="later" aria-hidden="true" hidden /><CircleCheckIcon className="hui-alert-state-icon" data-alert-icon="secured" aria-hidden="true" hidden />');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "alert-error") {
    code = code.replace(/\{connected \? \(\s*<CircleCheckIcon[^>]+>\s*\) : \(\s*<CircleAlertIcon[^>]+>\s*\)\}/,
      '<CircleCheckIcon className="hui-alert-state-icon" data-alert-icon="success" aria-hidden="true" hidden /><CircleAlertIcon className="hui-alert-state-icon" data-alert-icon="error" aria-hidden="true" />');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "dialog-form-submit" || name === "alert-dialog-async") {
    code = code.replace(/\{(?:pending &&|saving \?) \(\s*(<LoaderCircleIcon[\s\S]*?\/>)\s*\)(?: : null)?}/,
      '<span className="contents" data-form-spinner hidden>$1</span>');
    if (name === "alert-dialog-async") {
      code = `import { Spinner } from "@/registry/default/ui/spinner"\n${code.replace('"use client"', "")}`.replace('{status === "failed" && (', '{(')
        .replace("<AlertDialogBody>", "<AlertDialogBody hidden data-dialog-failure>")
        .replace("loading={pending}", "data-dialog-action")
        .replace(/Remove Dana(\s*<\/Button>)/, '<span className="contents" data-form-spinner hidden><Spinner decorative /></span>\nRemove Dana$1');
    }
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "dialog-close-confirmation") {
    const confirmation = /\{\/\* Confirmation dialog \*\/}[\s\S]*?<\/AlertDialog>/;
    const nested = code.match(confirmation)?.[0];
    if (nested) code = code.replace(confirmation, "").replace("</DialogPopup>", `${nested}\n      </DialogPopup>`);
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "alert-dialog-type-to-confirm") {
    code = code.replace("<form", '<form data-confirm-text={projectName}');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "otp-field-alphanumeric") {
    code = code.replace('normalizeValue={(next) => next.toUpperCase()}', 'normalize="uppercase"');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "otp-field-auto-verify") {
    code = code.replace(/\{status === "checking" \? \([\s\S]*?"Type any 6 digits\. The check starts on the last one\."\s*\)}/,
      '<span className="contents" data-otp-checking hidden><Spinner decorative size="sm" />Checking your code</span><span data-otp-status>Type any 6 digits. The check starts on the last one.</span>');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "otp-field-invalid") {
    code = code.replace("<Form", '<Form data-otp-expected={EXPECTED_CODE}');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "slider-form") {
    code = code.replace("<Slider defaultValue={40}>", '<Slider name="volume" aria-label="Volume" defaultValue={40}>');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "button-async-action" || name === "spinner-button") {
    const duration = code.match(/},\s*(\d+)\)|setStatus\("saved"\),\s*(\d+)\)/)?.slice(1).find(Boolean);
    code = code.replace("<Button", `<Button data-save-duration="${duration}"`);
    if (name === "button-async-action") {
      code = `import { Spinner } from "@/registry/default/ui/spinner"\n${code.replace('"use client";', "")}`
        .replace('loading={status === "saving"}', "")
        .replace(/(\s)Save changes\n/, '$1<span className="contents" data-save-spinner hidden><Spinner decorative /></span>\nSave changes\n');
    } else {
      code = code.replace("{saving && <Spinner decorative />}", '<span className="contents" data-save-spinner hidden><Spinner decorative /></span>')
        .replace('{saving ? "Saving changes…" : "Save changes"}', '<span className="contents" data-save-label>Save changes</span>');
    }
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "button-form-submit") {
    code = code.replace('variant="ghost"', 'variant="ghost" type="reset"');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "card-loading") {
    code = code.replace('{loading ? (\n          <div className="grid gap-2">', '{(\n          <div data-storage-loading className="grid gap-2">')
      .replace(') : (\n          <div>\n            <p', ')}{(\n          <div data-storage-values hidden>\n            <p');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "empty-filtered-results") {
    code = code.replace("key={value}", "key={value} data-invoice-filter={value}")
      .replace('{visible.length === 0 ? (\n            <TableRow>', '{(\n            <TableRow data-invoice-empty>')
      .replace('variant="secondary"\n                      size="sm"', 'variant="secondary" data-invoice-filter="All"\n                      size="sm"')
      .replace(') : (\n            visible.map((invoice)', ')}{(\n            invoices.map((invoice)')
      .replace('<TableRow key={invoice.id}>', '<TableRow key={invoice.id} data-invoice-status={invoice.status} hidden>');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (["ex-selection-echarts-area-chart", "ex-selection-echarts-pie-chart"].includes(name)) {
    code = name.includes("-area-")
      ? code.replace("key={choice.label}", 'key={choice.label} data-chart-choice={choice.key ?? ""}')
      : code.replace("key={category}", "key={category} data-chart-choice={category}");
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "ex-point-click-echarts-scatter-chart") {
    // The portable point picker uses the native change event from selectScatterPoint.
    code = code.replace(/<Select items=\{parkItems\}[\s\S]*?<\/Select>/,
      `<select aria-label="Park" defaultValue={park} className="bg-background text-foreground rounded-md border px-3 py-1 text-sm">
        {parkItems.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
      </select>`);
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "b-multiples-echarts-line-chart") {
    // Keep only the endpoints on each small plot's shared 0–100 scale.
    code = code.replace(/tickFormatter=\{[^\n]+\}/, 'tickFormatter={{ values: { 20: "", 40: "", 60: "", 80: "" } }}');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "ex-needle-echarts-gauge-chart") {
    code = code.replace("<Button size=", '<Button data-chart-readings={readings.join(",")} size=');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "ex-selectable-echarts-bar-list") {
    code = code.replace('<span className="text-muted-foreground">', '<span data-chart-caption className="text-muted-foreground">')
      .replace('<span className="text-foreground font-mono', '<span data-chart-total className="text-foreground font-mono');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "ex-select-echarts-tracker") {
    code = code.replace('aria-live="polite"', 'data-chart-start={index} aria-live="polite"');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "b-payslip-echarts-waterfall-chart") {
    code = code.replace(/<WaterfallChart\.Tooltip[^\n]+\/>/,
      '<WaterfallChart.Tooltip valueFormatter={{ type: "number", prefix: "$", grouping: true, locale: "en-US", negativeSign: "−" }} />');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "ex-negative-echarts-waterfall-chart") {
    code = code.replaceAll("Formatter={usd}", 'Formatter={{ type: "number", prefix: "$", suffix: "k", negativeSign: "−" }}');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "ex-values-echarts-waterfall-chart") {
    const compact = '{ type: "number", locale: "en-US", compactDigits: 1 }';
    code = code.replace(/valueFormatter=\{\(value, kind\) =>[\s\S]*?\n\s*\}/,
      `valueFormatter={{ type: "by-key", cases: [["total", ${compact}]], fallback: { ...${compact}, positiveSign: "+", negativeSign: "−", zeroSign: "−" } }}`);
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "b-portfolio-echarts-treemap") {
    code = code.replace("valueFormatter={share}",
      'valueFormatter={{ type: "number", divisor: TOTAL, multiplier: 100, round: true, suffix: "%" }}');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "ex-select-echarts-contribution-graph") {
    code = code.replace('aria-live="polite"', 'data-chart-start={index} aria-live="polite"')
      .replace('disabled={index === 0}', 'data-chart-step="-1" disabled={index === 0}')
      .replace('disabled={index === data.length - 1}', 'data-chart-step="1" disabled={index === data.length - 1}');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (["b-vendors-echarts-radar-chart", "b-market-share-echarts-pie-chart", "b-latency-echarts-area-chart"].includes(name)) {
    code = code.replace('key={key}', 'key={key} data-chart-choice={key} data-chart-dim');
    if (name === "b-market-share-echarts-pie-chart") {
      code = code.replace('>{value}M kg', ' data-chart-kilos={value}>{value}M kg')
        .replace('>({value}%)', ' data-chart-percent={value}>({value}%)')
        .replace('className="text-primary text-sm font-semibold tracking-tight sm:text-lg"', 'data-chart-kilos={TOTAL} className="text-primary text-sm font-semibold tracking-tight sm:text-lg"');
    }
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "b-air-echarts-gauge-chart") {
    code = code.replace('key={row.name}', 'key={row.name} data-chart-reading={row.index}');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (behavior?.chartOption) {
    code = code.replace('role="group"', `role="group" data-chart-option="${behavior.chartOption}"`);
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "b-inventory-echarts-treemap") {
    code = code.replace('key={option.key}',
      'key={option.key} data-stock-measure={option.key} data-stock-rows={JSON.stringify(stock.map((row) => [row.name, row.item, row[option.key]]))}');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "b-pipelines-echarts-tracker") {
    code = code.replace('>{run.run.slice(1)}', ' data-build-number>{run.run.slice(1)}')
      .replace('>{run.reason}', ' data-build-result>{run.reason}');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "b-meeting-echarts-heatmap") {
    code = code.replace('aria-live="polite"', 'aria-live="polite" data-chart-days={JSON.stringify(Object.entries(DAY_NAMES))} data-current-slot={JSON.stringify([slot.day, slot.hour, slot.people])}');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "b-errors-echarts-bar-list") {
    code = code.replace('>{Math.round((errors / TOTAL) * 100)}', ' data-error-share>{Math.round((errors / TOTAL) * 100)}')
      .replace('>{cause}', ' data-error-cause>{cause}')
      .replace('>{release}', ' data-error-release>{release}');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "ex-range-presets-echarts-area-chart") {
    code = code.replace('role="group" aria-label="Date range"', 'role="group" aria-label="Date range" data-chart-days={JSON.stringify(data.map(({ date, members, guests }) => [date, members, guests]))}')
      .replace('key={preset}', 'key={preset} data-chart-limit={preset}')
      .replace('data={data.slice(-days)}', 'data={data.slice(-days)} formatterData={data}');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "shimmer-text-status") {
    code = code.replace('{working ? "Reading three files…" : "Read three files"}',
      '<span className="contents" data-shimmer-caption>{working ? "Reading three files…" : "Read three files"}</span>');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "toolbar-media-controls") {
    code = code.replace('<p className="text-sm">{tracks[track]}</p>',
      '<p className="text-sm" data-playback-tracks={JSON.stringify(tracks)}>{tracks[track]}</p>')
      .replace('aria-label="Previous recording"', 'aria-label="Previous recording" data-playback-step="-1"')
      .replace('aria-label="Next recording"', 'aria-label="Next recording" data-playback-step="1"')
      .replace('aria-label={playing ? "Pause" : "Play"}', 'aria-label="Play" data-playback-toggle')
      .replace(/\{playing \? \(\s*(<PauseIcon[^>]+>)\s*\) : \(\s*(<PlayIcon[^>]+>)\s*\)\}/,
        '$2<span hidden data-playback-pause>$1</span>');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "toolbar-density-controls") {
    code = code.replace("<MenuCheckboxItem", "<MenuCheckboxItem closeOnClick={false}");
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "menubar-editor") {
    code = code.replace("<MenubarCheckboxItem", '<MenubarCheckboxItem closeOnClick={false} data-value="word-count"')
      .replaceAll("<MenubarRadioItem", "<MenubarRadioItem closeOnClick={false}")
      .replace('className={`mx-auto ${widths[width]}`}', 'data-editor-page className={`mx-auto ${widths[width]}`}')
      .replace('<div className="border-t-[0.5px] border-border px-4', '<div data-editor-word-count className="border-t-[0.5px] border-border px-4');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "carousel-thumbnails") {
    code = code.replace("const { index, scrollTo } = useCarousel()", "const index = 0")
      .replace('aria-current={photoIndex === index ? "true" : undefined}',
        'data-carousel-thumbnail={photoIndex} aria-current={photoIndex === index ? "true" : undefined}');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "resizable-collapsible") {
    code = code.replace('aria-controls="channels-sidebar"', 'data-resizable-toggle aria-controls="channels-sidebar"')
      .replace('{collapsed ? "Show channels" : "Hide channels"}',
        '<span className="contents" data-resizable-toggle-label>{collapsed ? "Show channels" : "Hide channels"}</span>');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "drawer-snap-points") {
    code = code.replace("<DrawerDescription>", '<DrawerDescription data-route-snap-description>');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "dialog-scrolling") {
    // `autofocus` does what the initialFocus ref does in React.
    code = code.replace("<DialogTitle ", "<DialogTitle autoFocus ");
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "drawer-side") {
    // HTML drawers swipe by their handle, which side drawers do not have.
    code = code.replace(/Swipe toward the \{side\} edge to dismiss it\./,
      '{side === "top" || side === "bottom" ? `Swipe the handle toward the ${side} edge to dismiss it.` : "Close it with the button in the corner."}')
      .replace(/The dismiss gesture always points[\s\S]*?every side\./, "The drawer leaves toward the edge it came from.");
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "command-sizes") {
    code = code.replace('className="space-y-2"', 'className="space-y-2 pb-2"');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "table-framed") {
    // The table cell's explicit font-weight utility takes precedence in React.
    code = code.replace('<TableCell className="font-medium">', "<TableCell>");
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "avatar-menu") {
    code = code.replace("<DropdownMenu>", '<DropdownMenu className="contents">');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "command-dialog") {
    code = code.replace("<CommandDialog open={open}", '<CommandDialog backdrop={false} hotkey="mod+k"');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "command-pages") {
    const pages = /\{page === "home" \? \(\s*(<CommandGroup key="home">[\s\S]+?<\/CommandGroup>)\s*\) : \(\s*(<CommandGroup key="appearance">[\s\S]+?<\/CommandGroup>)\s*\)\}/;
    const [, home, appearance] = code.match(pages);
    code = code.replace(pages, home.replace('key="home"', 'data-command-page="home"')
      .replace("trailingIcon={<ChevronRightIcon />}", 'data-command-next="appearance" trailingIcon={<ChevronRightIcon />}'))
      .replace("</Command>", `</Command><div hidden data-command-page-cache>${
        appearance.replace('key="appearance"', 'data-command-page="appearance"')
          .replace('leadingIcon={<SunIcon />}', 'data-demo-status="Appearance set to light." data-command-next="home" leadingIcon={<SunIcon />}')
          .replace('leadingIcon={<MoonIcon />}', 'data-demo-status="Appearance set to dark." data-command-next="home" leadingIcon={<MoonIcon />}')
      }</div>`)
      .replace('data-demo-status={"appearance"}', "")
      .replace('data-demo-status={"home"}', 'data-command-next="home"');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "liquid-glass-draggable") {
    code = code.replace("ref={areaRef}", "data-glass-area")
      .replace("<div style={{ transform:", "<div data-glass-position style={{ transform:");
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "ex-select-echarts-funnel-chart") {
    code = code.replace("key={row.stage}", "key={row.stage} data-chart-stage={index}");
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "tabs-controlled") {
    code = code.replace('          variant="secondary"', '          data-select-tab="invoices" variant="secondary"');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "textarea-form") {
    code = code.replace("<FieldControl", "<Textarea")
      .replace("render={<Textarea ref={inputRef} rows={4} />}", "rows={4}")
      .replace("<FieldError match={Boolean(error)}>{error}</FieldError>", '<FieldError>Write a message before you send.</FieldError>');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "autocomplete-form") {
    code = code.replace("  AutocompleteInput,", "  AutocompleteEmpty,\n  AutocompleteInput,")
      .replace("<AutocompletePopup>", "<AutocompletePopup><AutocompleteEmpty />");
    rewritten.set(path.join(root, entry.file), code);
    fileImports.find(({ ui }) => ui === "autocomplete")?.names.push("AutocompleteEmpty");
  }
  if (name === "autocomplete-limit") {
    code = code.replace("{hidden > 0 && (", "{(")
      .replace("<AutocompleteStatus>", "<AutocompleteStatus data-manage-status>");
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "autocomplete-async" || name === "combobox-async") {
    const autocomplete = name === "autocomplete-async";
    const status = autocomplete
      ? '<span data-listbox-message></span><span data-listbox-loading hidden className="flex items-center justify-between gap-2">Searching cities<LoaderCircleIcon className="size-4 motion-safe:animate-spin" aria-hidden="true" /></span><span data-listbox-error hidden className="text-destructive">Suggestions are unavailable. Keep typing to try again.</span>'
      : '<span data-listbox-message>Type a name to search the directory.</span><span data-listbox-loading hidden className="flex items-center gap-2"><Spinner className="size-3.5" />Searching…</span>';
    code = code.replace("items={results}", `items={${autocomplete ? "cities" : "directory"}}`)
      .replace("{status}", status)
      .replace(/<(Autocomplete|Combobox)Status>/, "<$1Status data-manage-status>")
      .replace('{query !== "" && (', "{(");
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "kanban-list-save-moves") {
    code = code.replace('<p className=', '<p data-kanban-summary className=');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "color-picker-controlled") {
    code = code.replace('<div className="flex items-center', '<div data-color-summary className="flex items-center');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "color-picker-popover") {
    code = code.replace("<PopoverTrigger", "<PopoverTrigger data-color-summary");
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "calendar-presets") {
    code = code.replace('key={label}', 'key={label} data-preset-days={days}');
  }
  if (["calendar-demo", "calendar-disabled-dates", "calendar-dropdown", "calendar-range", "calendar-presets"].includes(name)) {
    code = code.replace("<Calendar", `<Calendar data-docs-dates="${name}"`);
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "calendar-popover") {
    code = code.replace("<Popover open={open} onOpenChange={setOpen}>", "<Popover>")
      .replace("{date\n            ? date.toLocaleDateString", "<span data-calendar-label>{date\n            ? date.toLocaleDateString")
      .replace(': "Choose a date"}', ': "Choose a date"}</span>');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "group-with-input") {
    code = code.replace('{copied ? <CheckIcon /> : <CopyIcon />}', '<CheckIcon data-copy-done hidden /><CopyIcon data-copy-ready />')
      .replace('{copied ? "Copied" : "Copy"}', '<span data-copy-label>Copy</span>')
      .replace('{result === "manual" ? "Copy the selected link manually." : null}', "")
      .replace('{copied && <span className="sr-only">Link copied.</span>}', "");
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "input-group-buttons") {
    code = code.replace('{visible ? <EyeOffIcon /> : <EyeIcon />}', '<EyeOffIcon data-password-shown hidden /><EyeIcon data-password-hidden />');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "input-group-textarea") {
    code = code.replace("<InputGroupText>\n            {limit - reply.length}", "<InputGroupText data-reply-count>\n            {limit - reply.length}");
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "select-form") {
    code = code.replace('<FieldError match={Boolean(error)}>{error}</FieldError>', '<FieldError>Select a framework.</FieldError>');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "number-field-ticket-count") {
    code = code.replace("value={counts[extra.id] ?? 0}", "value={counts[extra.id] ?? 0} data-extra-price={extra.price}")
      .replace('<p className="m-0 text-muted-foreground">${extra.price}', '<p data-extra-price-label={extra.price} className="m-0 text-muted-foreground">${extra.price}')
      .replace("<span>${total}</span>", '<span data-extra-total>${total}</span>');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "field-validity") {
    code = code.replace("rules.map((rule) =>", "rules.map((rule, index) =>")
      .replace("key={rule.label}", "key={rule.label} data-password-rule={index}")
      .replace('<Icon className="size-3.5 shrink-0" aria-hidden="true" />',
        '<CheckIcon data-rule-check className="size-3.5 shrink-0" aria-hidden="true" hidden={!met} /><CircleIcon data-rule-circle className="size-3.5 shrink-0" aria-hidden="true" hidden={met} />');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "field-complete-form") {
    code = code.replace("<SelectValue />", '<SelectValue placeholder="Select your role" />');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "radio-group-form") {
    code = code.replace('<RadioGroup defaultValue="next">', '<RadioGroup defaultValue="next" name="framework">');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "menu-close-on-click") {
    code = code.replace("<MenuTrigger render=", "<MenuTrigger data-zoom-label render=")
      .replace("disabled={zoom === 200}", 'data-zoom-action="in"')
      .replace("disabled={zoom === 50}", 'data-zoom-action="out"')
      .replace(/<MenuItem\s*>Reset to 100%/, '<MenuItem data-zoom-action="reset">Reset to 100%');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "popover-edit-name") {
    code = code.replace('title={name}>{name}</span>', 'data-workspace-label title={name}>{name}</span>')
      .replace("<Popover open={open} onOpenChange={setOpen}>", "<Popover>");
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "popover-color-swatch") {
    code = code.replace('<span aria-hidden="true" className={`size-3', '<span data-current-swatch aria-hidden="true" className={`size-3')
      .replace('Label color: {selected.name}', 'Label color: <span className="contents" data-swatch-label>{selected.name}</span>')
      .replace('aria-label={color.name}', 'aria-label={color.name} data-swatch-class={color.className}')
      .replace('{color.name === selected.name ? <CheckIcon className="size-4" /> : null}', '<CheckIcon className="size-4" hidden={color.name !== selected.name} />');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "collapsible-advanced-settings") {
    code = code.replace("<Collapsible open={open} onOpenChange={setOpen}>", "<Collapsible>")
      .replace("ref={timeoutRef}", 'data-timeout-control');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "table-user-roles") {
    code = code.replace("disabled={role === member.role}", 'data-menu-role={role} data-disabled={role === member.role ? "" : undefined} aria-disabled={role === member.role || undefined}');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "table-selection") {
    code = code.replace('aria-label="Select all files"', 'aria-label="Select all files" data-file-select-all')
      .replace('aria-label={`Select ${file.name}`}', 'aria-label={`Select ${file.name}`} data-file-select');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "skeleton-dashboard-card") {
    code = code.replace('{loading ? (\n          <div aria-hidden="true">', '{(\n          <div aria-hidden="true" data-revenue-loading>')
      .replace(') : (\n          <div>\n            <p', ')}{(\n          <div data-revenue-values hidden>\n            <p');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "switch-pending") {
    code = code.replace('{pending && <Spinner decorative size="sm" />}', '<span className="contents" data-preference-spinner hidden><Spinner decorative size="sm" /></span>');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "native-select-toolbar") {
    code = code.replace("value={status}", "defaultValue={status}")
      .replace("value={sort}", "defaultValue={sort}")
      .replace("key={task.title}", "key={task.title} data-task-status={task.status} data-task-day={task.day}");
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "density-demo") {
    code = code.replace("aria-pressed={density === value}", "data-density-option={value} aria-pressed={density === value}");
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "input-group-search") {
    code = code.replace("{query && (", "{(").replace('<InputGroupAddon align="inline-end">', '<InputGroupAddon hidden align="inline-end">');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (["pagination-demo", "pagination-full", "pagination-mini", "pagination-results"].includes(name)) {
    code = code.replace(/onClick: \(event:[^\n]+=> \{[\s\S]+?\n\s*},/, "");
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "pagination-mini" || name === "pagination-results") {
    if (name === "pagination-mini") {
      code = code.replace("<div className=", "<div data-pagination-values={JSON.stringify(entries.map(({ title, date }) => [title, date]))} className=")
        .replace('{index > 0 ? <PaginationPrevious {...linkTo(index - 1)} /> : null}', '<PaginationPrevious {...linkTo(index - 1)} hidden={index === 0} />');
    } else {
      code = code.replace("<div className=", "<div data-pagination-values={JSON.stringify(invoices)} data-pagination-size={pageSize} data-pagination-disabled={disabledLink} className=")
        .replace('<ul className=', '<ul data-pagination-rows className=');
    }
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "preview-card-shared") {
    code = code.replace("<PreviewCard<Guide>>", "<PreviewCard>").replace("{({ payload }) => (", "{(")
      .replace("payload={guide}", "data-preview-key={guide.href}")
      .replace("{payload ? (", "{guides.map((guide, index) => (")
      .replace('<div className="grid gap-1 text-sm">', '<div key={guide.href} data-preview-content={guide.href} hidden={index > 0} className="grid gap-1 text-sm">')
      .replaceAll("{payload.", "{guide.").replace(") : null}", "))}");
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name === "sheet-filters") {
    code = code.replace('Filters{selected.length > 0 && ` (${selected.length})`}', '<span data-invoice-filter-count>Filters{selected.length > 0 && ` (${selected.length})`}</span>')
      .replace('<Button variant="ghost"', '<Button data-invoice-filter-clear variant="ghost"');
    rewritten.set(path.join(root, entry.file), code);
  }
  if (name.startsWith("preview-card-") && /return \(\s*<p className=/.test(code)) {
    // Popup content is kept in the DOM for the custom element. A paragraph
    // would be implicitly closed by the HTML parser at the first block.
    code = code.replace("<p className=", '<div role="paragraph" className=').replace(/<\/p>(\s*)\)\s*}/, "</div>$1)\n}");
    rewritten.set(path.join(root, entry.file), code);
  }
  // Keep the original if the browser components cannot reproduce an action.
  if (hasControlledEvents(code === ast.text ? ast : ts.createSourceFile(entry.file, code, ts.ScriptTarget.Latest))) {
    if (process.env.HUI_DOCS_AUDIT) console.log(name + "\thandlers");
    continue;
  }
  for (const entry of fileImports) {
    const current = adapters.get(entry.key) ?? { ...entry, names: new Set() };
    entry.names.forEach(value => current.names.add(value));
    current.defaultImport ||= entry.defaultImport;
    adapters.set(entry.key, current);
  }
  const key = `${entry.file}:${entry.exportName}`;
  if (!imports.has(key)) imports.set(key, imports.size);
  entries.push({ ...record, index: imports.get(key), behavior, toast });
}

const cache = path.join(root, "node_modules/.cache/honestui-framework-docs");
await mkdir(cache, { recursive: true });
const bundled = path.join(cache, "capture-examples.mjs");
await build({
  absWorkingDir: root,
  stdin: { contents: [
    ...[...imports.entries()].map(([key, i]) => {
      const [file, symbol] = key.split(":");
      return symbol === "default" ? `import example${i} from "./${file}";` : `import {${symbol} as example${i}} from "./${file}";`;
    }),
    `export default [${Array.from({ length: imports.size }, (_, i) => `example${i}`).join(",")}];`,
  ].join("\n"), resolveDir: root, loader: "ts" },
  outfile: bundled, bundle: true, platform: "node", format: "esm", charset: "utf8",
  define: { "process.env.NODE_ENV": '"production"' },
  packages: "bundle", external: ["react", "react/*", "react-dom", "react-dom/*", "@base-ui/react/autocomplete", "zod"], logLevel: "warning",
  plugins: [{
    name: "portable-docs-markup",
    setup(builder) {
      builder.onLoad({ filter: /\.tsx$/ }, ({ path: file }) =>
        rewritten.has(file) ? { contents: rewritten.get(file), loader: "tsx" } : undefined);
      builder.onResolve({ filter: /^next\/link$/ }, () => ({ path: "next/link", namespace: "portable" }));
      builder.onResolve({ filter: /^(?:@\/|honestui\/(?:charts|shaders)$)/ }, ({ path: key }) =>
        adapters.has(key) ? { path: key, namespace: "portable" } : undefined);
      builder.onLoad({ filter: /.*/, namespace: "portable" }, ({ path: key }) => {
        if (key === "next/link") return { contents: 'import { createElement } from "react"; export default (props) => createElement("a", props);', resolveDir: root };
        const spec = adapters.get(key);
        if (key === "@/lib/utils") return { contents: 'export const cn = (...values) => values.flat(Infinity).filter(Boolean).join(" ");' };
        const contents = [`import { ui, chart, chartPart, shader, calendarPicker, colorPicker, kanbanList } from ${JSON.stringify(runtime)};`];
        for (const name of spec.names) {
          const helper = chartHelpers.get(key)?.get(name);
          if (helper) {
            contents.push(helper);
            continue;
          }
          let expr = `() => { throw new Error(${JSON.stringify(`No portable implementation for ${name}`)}); }`;
          if (spec.ui === "toast" && name === "toastManager") expr = "null";
          else if (spec.ui === "calendar" && name === "Calendar") expr = "calendarPicker";
          else if (spec.ui === "color-picker" && name === "ColorPicker") expr = "colorPicker";
          else if (spec.ui === "kanban-list" && name === "KanbanList") expr = "kanbanList";
          else if (spec.ui === "color-picker" && name === "formatColor") expr = "() => ''";
          else if (spec.ui) expr = `ui(${JSON.stringify(spec.ui)}, ${JSON.stringify(name)}, ${JSON.stringify(available)}, ${JSON.stringify(elements)})`;
          if (spec.isChart && charts[name]) expr = `chart(${JSON.stringify(charts[name])}, ${JSON.stringify(chartParts[name])})`;
          else if (spec.isChart && partNames.has(name)) expr = `chartPart(${JSON.stringify(name)})`;
          if (spec.isShader) expr = `shader(${JSON.stringify(spec.shader ? shaders[spec.shader] : shaderSymbols[name])})`;
          contents.push(`export const ${name} = ${expr};`);
        }
        if (spec.defaultImport) contents.push(`export default ${spec.shader ? `shader(${JSON.stringify(shaders[spec.shader])})` : "() => { throw new Error('Unsupported default export'); }"};`);
        return { contents: contents.join("\n"), resolveDir: root };
      });
    },
  }],
});
const examples = (await import(pathToFileURL(bundled).href)).default;
const data = {};
const toastBehaviors = [];
for (const { name, index, embed, interactive, behavior, toast } of entries) {
  try {
    // Preserve React's inline text boundaries where adjacent text changes glyph positioning.
    const render = embed === "charts" || ["resizable-collapsible", "kanban-list-save-moves"].includes(name)
      ? renderToString : renderToStaticMarkup;
    const markup = render(createElement(examples[index]), { identifierPrefix: `demo-${name}-` });
    const supplementary = toast ? "<hui-toast-panel hidden></hui-toast-panel>" : "";
    const output = markup + supplementary;
    if ((!staticExamples.has(name) && !output.includes("hui-")) || markup.includes("<template") || markup.includes("<script") && !["charts", "calendar-picker", "color-picker-panel", "kanban-list"].includes(embed)) continue;
    const example = await formatMarkup(output, name, behavior?.setup.toString().includes("data-slot"));
    const tagModules = [...new Set(example.tags.map(tag => api.elements.find(element => element.tag === tag)?.module).filter(Boolean))].sort();
    data[name] = {
      markup: output,
      code: example.code,
      modules: tagModules.length ? tagModules : undefined,
      embed,
      interactive,
      behavior: toast
        ? { name, source: toast.javascript, typescript: toast.typescript }
        : behavior ? { name, source: behavior.setup.toString() } : undefined,
    };
    if (toast) toastBehaviors.push(`  ${JSON.stringify(name)}: { setup: ${toast.javascript} },`);
  } catch (error) {
    if (toast) throw error;
    if (process.env.HUI_DOCS_AUDIT) console.log(name + "\t" + error.message);
  }
}
for (const type of (await catalog()).types) {
  if (!/^(demo|block|screen)\//.test(type)) continue;
  const markup = `<hui-catalog type="${type}"></hui-catalog>`;
  const name = type.replace(/^demo\//, "");
  data[name] = { markup, code: markup, embed: "catalog" };
}
const out = path.join(root, "public/_hui-docs");
await mkdir(out, { recursive: true });
await Promise.all([
  writeFile(path.join(out, "examples.json"), JSON.stringify(data)),
  source("scripts/docs-examples/behaviors.mjs").then(code => writeFile(path.join(out, "behaviors.js"),
    `${code}
Object.assign(behaviors, {
${toastBehaviors.join("\n")}
});
`)),
]);
console.log(`Built ${Object.keys(data).length} portable docs demos.`);
