"use client";

import { FaqSplit, RECTO_CONTACT } from "@/registry/default/marketing/blocks/faq-split";
import { support } from "./preview-links";

export function FaqSplitPreview() {
  return <FaqSplit contact={{ ...RECTO_CONTACT, link: support }} />;
}
