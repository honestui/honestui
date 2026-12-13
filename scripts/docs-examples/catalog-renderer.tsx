import type { ComponentProps } from "react";
import { honestLibrary, Renderer } from "@/registry/honest-ai/generative";

export function CatalogRenderer(props: Omit<ComponentProps<typeof Renderer>, "library">) {
  return <Renderer library={honestLibrary} {...props} />;
}
