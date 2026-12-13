import { useMemo, type ComponentProps } from "react";
import { GenerativeChat, fetchLLM, openAIAdapter, openAIMessageFormat } from "@/registry/honest-ai/generative/chat";

type ChatOptions = Partial<ComponentProps<typeof GenerativeChat>> & { endpoint?: string };

export function CatalogChat({ endpoint = "/api/chat", llm, ...props }: ChatOptions) {
  const client = useMemo(() => llm ?? fetchLLM({
    url: endpoint,
    streamAdapter: openAIAdapter(),
    messageFormat: openAIMessageFormat,
  }), [endpoint, llm]);
  return <GenerativeChat {...props} llm={client} />;
}
