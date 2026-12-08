"use client";

import { Check, Copy, Download } from "honestui/icons";
import { AssetGlyph } from "@/components/docs/icons/asset-detail";
import { HighlightedDemoCode } from "@/components/docs/component/highlighted-demo-code";
import { Button } from "@/components/ui/button";
import { DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { Toggle, ToggleGroup } from "@/components/ui/toggle";
import type { AssetCollection } from "@/globals/constants/icon-categories";
import { useConfig } from "@/hooks/use-config";
import { formatVariant, type AssetMatch } from "@/lib/asset-catalog";
import type { AssetComponent } from "@/lib/asset-modules";
import { getAssetHtml, getDocsFramework } from "@/lib/docs-frameworks";
import { useClipboard } from "@mantine/hooks";
import type * as React from "react";
import styles from "./asset-code-panel.module.css";

export interface CodeSettings {
  color: string;
  stroke: number;
  rotation: number;
  opacity: number;
  blur: number;
  round: boolean;
  flipX: boolean;
  flipY: boolean;
}

/**
 * The studio's code view: the snippet for the docs' framework and the SVG
 * file, both written from the edits made on the canvas.
 */
export function AssetCodePanel({
  collection,
  match,
  related,
  getComponent,
  onSelect,
  settings,
  edited,
  strokes,
  size,
  svgMarkup,
  onDownload,
  onReset,
}: {
  collection: AssetCollection;
  match: AssetMatch;
  /** Every asset drawn from the same base artwork, including this one. */
  related: AssetMatch[];
  getComponent: (sourceKey: string, exportName: string) => AssetComponent | undefined;
  onSelect: (exportName: string) => void;
  settings: CodeSettings;
  edited: boolean;
  /** Whether stroke width and corners apply. */
  strokes: boolean;
  size: number;
  svgMarkup: string;
  onDownload: () => void;
  onReset: () => void;
}) {
  const { asset, group } = match;
  const framework = useConfig((state) => getDocsFramework(state.docsFramework));
  const importPath = `honestui/${collection}`;
  const html =
    framework.id === "react" ? undefined : getAssetHtml(framework.id, collection, asset.id);
  const snippet = html
    ? `${html.element}\n\n<!-- Or as an image -->\n${html.image}`
    : `import { ${asset.exportName} } from "${importPath}";\n\n${jsx(asset.exportName, settings, strokes, size)}`;

  return (
    <div className={styles.panel}>
      <header className={styles.header}>
        <span className={styles.tile}>
          <AssetGlyph
            Component={getComponent(group.sourceKey, asset.exportName)}
            collection={collection}
            exportName={asset.exportName}
            size={collection === "icons" ? 26 : 32}
          />
        </span>
        <div className={styles.titles}>
          <DialogTitle className={styles.title}>{asset.name}</DialogTitle>
          <p className={styles.meta}>
            {importPath} · {group.name}
          </p>
        </div>
      </header>

      <Tabs defaultValue="code" size="small" className={styles.tabs}>
        <div className={styles.tabBar}>
          <TabsList className={styles.tabList}>
            <TabsTab value="code">{framework.name}</TabsTab>
            <TabsTab value="svg">SVG</TabsTab>
          </TabsList>
          {edited && (
            <p className={styles.edited}>
              <span aria-hidden="true" /> With your edits
              <Button variant="link" size="xs" onClick={onReset}>
                Reset
              </Button>
            </p>
          )}
        </div>

        <TabsPanel value="code">
          <CodeBlock code={snippet} language={html ? "html" : "tsx"} label="code" />
        </TabsPanel>
        <TabsPanel value="svg">
          <CodeBlock
            code={svgMarkup || "Loading…"}
            language="html"
            label="SVG"
            action={
              <Button variant="ghost" size="xs" onClick={onDownload}>
                <Download aria-hidden="true" /> {size}px
              </Button>
            }
          />
        </TabsPanel>
      </Tabs>

      {related.length > 1 && (
        <div className={styles.styleRow}>
          <span className={styles.label}>Style</span>
          <ToggleGroup
            size="sm"
            aria-label="Style"
            value={[asset.exportName]}
            onValueChange={(value) => value[0] && onSelect(value[0])}
          >
            {related.map((style) => (
              <Toggle
                key={style.asset.exportName}
                value={style.asset.exportName}
                aria-label={style.asset.exportName}
              >
                <AssetGlyph
                  Component={getComponent(style.group.sourceKey, style.asset.exportName)}
                  collection={collection}
                  exportName={style.asset.exportName}
                  size={16}
                />
                {formatVariant(style.asset.variant)}
              </Toggle>
            ))}
          </ToggleGroup>
        </div>
      )}
    </div>
  );
}

function CodeBlock({
  code,
  language,
  label,
  action,
}: {
  code: string;
  language: string;
  label: string;
  action?: React.ReactNode;
}) {
  const { copy, copied, error } = useClipboard({ timeout: 1500 });

  return (
    <div className={styles.code}>
      <div className={styles.codeTools}>
        {action}
        <Button
          variant="ghost"
          size="xs"
          aria-label={`Copy ${label}`}
          onClick={() => copy(code)}
        >
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {copied ? "Copied" : "Copy"}
        </Button>
        <span role="status" className="sr-only">
          {error ? "Copy failed" : copied ? "Copied" : ""}
        </span>
      </div>
      <HighlightedDemoCode code={code} language={language} className={styles.source} />
    </div>
  );
}

/** The JSX for the asset as edited, one prop per line once it grows. */
function jsx(name: string, settings: CodeSettings, strokes: boolean, size: number) {
  const props = [`size={${size}}`];
  if (strokes && settings.stroke !== 2) props.push(`strokeWidth={${settings.stroke}}`);
  if (strokes && !settings.round) props.push(`strokeLinecap="square"`, `strokeLinejoin="miter"`);
  if (settings.color) props.push(`color="${settings.color}"`);

  const style: string[] = [];
  const transforms = [
    settings.rotation ? `rotate(${settings.rotation}deg)` : "",
    settings.flipX || settings.flipY
      ? `scale(${settings.flipX ? -1 : 1}, ${settings.flipY ? -1 : 1})`
      : "",
  ].filter(Boolean);
  if (transforms.length) style.push(`transform: "${transforms.join(" ")}"`);
  if (settings.opacity !== 100) style.push(`opacity: ${settings.opacity / 100}`);
  if (settings.blur) style.push(`filter: "blur(${+(settings.blur / 3).toFixed(2)}px)"`);
  if (style.length) props.push(`style={{ ${style.join(", ")} }}`);
  props.push(`aria-hidden="true"`);

  return props.length > 2
    ? `<${name}\n${props.map((prop) => `  ${prop}`).join("\n")}\n/>`
    : `<${name} ${props.join(" ")} />`;
}

/** Puts each element of serialized SVG on its own line, indented by depth. */
export function formatSvg(markup: string) {
  let depth = 0;
  return markup
    .replace(/>\s*</g, ">\n<")
    .split("\n")
    .map((line) => {
      if (line.startsWith("</")) depth = Math.max(0, depth - 1);
      const out = "  ".repeat(depth) + line;
      if (/^<[^!/?][^>]*[^/]>$/.test(line) && !line.includes("</")) depth += 1;
      return out;
    })
    .join("\n");
}
