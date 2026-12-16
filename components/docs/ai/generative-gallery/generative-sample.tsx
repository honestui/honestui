import { absoluteUrl } from "@/lib/utils";
import { ComponentPreviewTabs } from "@/components/docs/component/component-preview-tabs";
import { CodeBlock } from "@/components/docs/mdx/components/code";
import { EditExample } from "./edit-example";
import { GallerySampleView } from "./sample-view";
import { gallerySamples } from "./samples";

/** A gallery entry: the rendered reply, and the Markdown the model wrote for it. */
export function GenerativeSample({ id, title }: { id: string; title?: string }) {
  const sample = gallerySamples[id];
  const reply = sample?.reply ?? "";
  const label = title ?? sample?.title ?? id;
  return (
    <ComponentPreviewTabs
      id={`example-${id}`}
      tabIndex={-1}
      role="group"
      aria-label={label}
      className="scroll-mt-[calc(var(--docs-header,5rem)+1rem)] outline-none"
      align="start"
      playground
      data-component-preview={`gallery-${id}`}
      title={label}
      titleAction={sample && <EditExample id={id} title={label} />}
      component={<GallerySampleView id={id} />}
      source={<CodeBlock code={reply.replaceAll("{origin}", absoluteUrl(""))} language="md" title="reply.md" />}
    />
  );
}
