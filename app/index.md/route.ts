import { generateHomeMarkdown } from "@/lib/agent-docs";
import {
  NEGOTIATED_VARY_HEADER,
  NON_HTML_ROBOTS_HEADER,
} from "@/lib/content-negotiation";

export const dynamic = "force-static";
export const revalidate = false;

export async function GET() {
  return new Response(await generateHomeMarkdown(), {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "vary": NEGOTIATED_VARY_HEADER,
      "x-content-type-options": "nosniff",
      ...NON_HTML_ROBOTS_HEADER,
    },
  });
}
