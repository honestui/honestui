import { useState } from "react";
import { ComponentPreviewSourceProvider } from "@/components/docs/component/component-preview-source-context";
import ProseDemo from "@/registry/honest-ai/examples/prose-demo";

// The site supplies a separate playground controls panel. Standalone embeds
// need their own target so the customization and export controls stay usable.
export function CatalogProse() {
  const [panel, setPanel] = useState<HTMLDivElement | null>(null);
  return (
    <ComponentPreviewSourceProvider onSourceChange={() => {}} playgroundPortal={panel}>
      <ProseDemo />
      <div ref={setPanel} />
    </ComponentPreviewSourceProvider>
  );
}
