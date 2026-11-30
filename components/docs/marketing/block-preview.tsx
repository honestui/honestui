import { ComponentSource } from "@/components/docs/component/component-source";
import { DocsFigmaButton } from "@/components/docs/layout/docs-figma-button";
import { getMarketingFigmaPageHref } from "@/lib/figma-docs";
import { CliBlock } from "@/components/docs/mdx/components/cli-block";
import { getMarketingBlock, getMarketingPreviewHref } from "@/lib/marketing/catalog";

import { BlockPreviewFrame } from "./block-preview-frame";

const STATE_LABEL: Record<string, string> = { success: "Sent", error: "Failed" };

/** A block's preview, its install command, and its source. */
export function BlockPreview({ name }: { name: string }) {
  const block = getMarketingBlock(name);
  if (!block) return null;
  const figmaHref = getMarketingFigmaPageHref(name);

  return (
    <div data-block-preview={name}>
      <BlockPreviewFrame
        title={block.title}
        actions={figmaHref && <DocsFigmaButton href={figmaHref} title={block.title} />}
        fixedHeight={block.previewHeight}
        views={[
          { label: "Default", href: getMarketingPreviewHref(name) },
          ...(block.states ?? []).map((state) => ({
            label: STATE_LABEL[state] ?? state,
            href: getMarketingPreviewHref(name, state),
          })),
        ]}
      />
      <CliBlock commands={[name]} />
      <ComponentSource className="mt-3" name={name} title={`${name}.tsx`} />
    </div>
  );
}
