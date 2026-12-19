// Copyright (c) 2011-2024 Thesys Inc. MIT; see the generative source LICENSE.
import { createCompletionDecoder } from "../../../../core/intelligent/frames";

/**
 * Shared line iterator for streamed HTTP responses.
 *
 * Buffers the leftover partial line between network chunks so an SSE event (or
 * NDJSON record) split across two `reader.read()` results is reassembled rather
 * than silently dropped. The reference implementation lived in
 * `openai-readable-stream.ts`; this extracts it so `ag-ui.ts` and
 * `openai-completions.ts` share the same correct buffering.
 *
 * Yields each complete line verbatim (caller strips any `data: ` SSE prefix);
 * blank lines are skipped. The trailing buffered line is flushed on stream end.
 *
 * @internal
 */
export async function* sseLineIterator(response: Response): AsyncGenerator<string> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("No response body");

  const decoder = new TextDecoder();
  let buffer = "";
  let ended = false;
  try {
    while (!ended) {
      const { done, value } = await reader.read();
      ended = done;
      buffer += decoder.decode(value, { stream: !done });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (line.trim()) yield line;
      }
    }
    if (buffer.trim()) yield buffer;
  } finally {
    // An adapter can finish early on a provider error or output limit.
    if (!ended) void reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

/** Preserve event boundaries when a provider wraps one JSON event over multiple data lines. */
export async function* sseDataIterator(response: Response): AsyncGenerator<string> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("No response body");
  const decode = createCompletionDecoder();
  let ended = false;
  try {
    while (!ended) {
      const { value, done } = await reader.read();
      ended = done;
      for (const { data } of decode(value)) {
        if (data === "[DONE]") return;
        if (data) yield data;
      }
    }
  } finally {
    if (!ended) void reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
