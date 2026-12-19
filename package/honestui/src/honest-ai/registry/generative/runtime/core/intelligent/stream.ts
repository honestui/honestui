import { compileIntelligentUI } from "./compiler";
import { createCompletionDecoder } from "./frames";
import { splitReply } from "./reply";
import { sourceIdFor, validImage, type IntelligentPatch } from "./patches";
import { MAX_IMAGES, MAX_SOURCE, type IntelligentImage } from "./types";

export interface IntelligentStreamOptions {
  /** Resolve against an app-owned catalog. Never fetch a model-supplied URL. */
  resolveImage?: (query: string, signal: AbortSignal) => Promise<IntelligentImage | null>;
  /** Cancels image lookups. Also pass this to your upstream fetch. */
  signal?: AbortSignal;
}

/**
 * A compiler per text stream. The wire only sends the suffix changed by the
 * next chunk, including any implicit closing tags. Completed blocks are frozen.
 */
export function createIntelligentCompiler() {
  let content = "";
  let doneThrough = -1;
  let previous = "";
  let lastSize = 0;

  return function push(delta: string, final = false): IntelligentPatch[] {
    // Content is still forwarded when falling back to client-side compilation.
    if (content.length >= MAX_SOURCE * 4 || delta.length > MAX_SOURCE * 4) return [];
    content += delta;
    if (!content.includes("genui")) return [];
    if (!final && !/[>}\n`]/.test(delta) && content.length - lastSize < 48) return [];
    lastSize = content.length;
    const patches: IntelligentPatch[] = [];
    const parts = splitReply(content, !final);
    for (let part = doneThrough + 1; part < parts.length; part++) {
      const block = parts[part];
      const complete = block.closed || final;
      if (block.kind !== "genui") {
        if (part + 1 < parts.length) doneThrough = part;
        continue;
      }
      try {
        const program = compileIntelligentUI(block.text, { streaming: !complete });
        if (program && (complete || program.code !== previous)) {
          let keep = 0;
          while (keep < previous.length && previous[keep] === program.code[keep]) keep++;
          patches.push({
            type: "program", part, size: block.text.length, sourceId: sourceIdFor(block.text), complete, keep,
            append: program.code.slice(keep), queries: program.queries,
          });
          previous = program.code;
        }
      } catch {
        // Preserve the provider text. The client retains the last good view
        // and can report a precise diagnostic once the fence is closed.
      }
      if (complete) {
        doneThrough = part;
        previous = "";
      }
    }
    return patches;
  };
}

/**
 * Add GenUI events to a Chat Completions SSE stream. Original events (including
 * token usage, errors and finish reasons) stay available to ordinary readers.
 */
export function compileIntelligentStream(
  source: ReadableStream<Uint8Array>,
  { resolveImage, signal }: IntelligentStreamOptions = {},
): ReadableStream<Uint8Array> {
  const reader = source.getReader();
  const encoder = new TextEncoder();
  const decode = createCompletionDecoder();
  const push = createIntelligentCompiler();
  const pending = new Map<string, Promise<void>>();
  const abort = new AbortController();
  const lookupSignal = signal ? AbortSignal.any([signal, abort.signal]) : abort.signal;
  let stopped = false;
  let finished = false;

  function send(controller: ReadableStreamDefaultController<Uint8Array>, patch: IntelligentPatch) {
    if (stopped) return;
    controller.enqueue(encoder.encode(`data: ${JSON.stringify({ genui: patch })}\n\n`));
    if (!resolveImage || patch.type !== "program") return;
    for (const query of patch.queries) {
      if (pending.has(query) || pending.size >= MAX_IMAGES || lookupSignal.aborted) continue;
      const task = Promise.resolve().then(() => resolveImage(query, lookupSignal))
        .catch(() => null).then((image) => {
          if (!lookupSignal.aborted)
            send(controller, { type: "image", query, image: image && validImage(image) ? image : null });
        });
      pending.set(query, task);
    }
  }

  async function finish(controller: ReadableStreamDefaultController<Uint8Array>) {
    if (finished) return;
    finished = true;
    for (const patch of push("", true)) send(controller, patch);
    if (!pending.size || lookupSignal.aborted) return;
    // A slow or uncooperative image service must never hold a reply open.
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopWaiting: () => void;
    const timeout = new Promise<void>(resolve => {
      timer = setTimeout(resolve, 1500);
      stopWaiting = () => resolve();
      lookupSignal.addEventListener("abort", stopWaiting, { once: true });
    });
    try {
      await Promise.race([Promise.all(pending.values()), timeout]);
    } finally {
      clearTimeout(timer);
      lookupSignal.removeEventListener("abort", stopWaiting!);
      abort.abort();
    }
  }

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        // A network chunk can end in the middle of a UTF-8 character or
        // event. Keep reading until this pull can actually deliver a frame.
        while (!stopped) {
          const { value, done } = await reader.read();
          if (stopped) return;
          const events = decode(value);
          for (const { event, data } of events) {
            if (data === "[DONE]") await finish(controller);
            if (stopped) return;
            controller.enqueue(encoder.encode(event + "\n\n"));
            if (finished) {
              // DONE is terminal even when the provider leaves the socket open.
              stopped = true;
              controller.close();
              if (!done) void reader.cancel().catch(() => {});
              reader.releaseLock();
              return;
            }
            if (!data) continue;
            let delta: unknown;
            try {
              delta = JSON.parse(data)?.choices?.[0]?.delta?.content;
            } catch { continue; }
            if (typeof delta === "string" && delta) {
              for (const patch of push(delta)) send(controller, patch);
            }
          }
          if (done) {
            await finish(controller);
            if (!stopped) {
              stopped = true;
              reader.releaseLock();
              controller.close();
            }
          }
          if (events.length) break;
        }
      } catch (error) {
        if (!stopped) {
          stopped = true;
          abort.abort();
          reader.releaseLock();
          controller.error(error);
        }
      }
    },
    cancel(reason) {
      stopped = true;
      abort.abort();
      return reader.cancel(reason).finally(() => reader.releaseLock());
    },
  });
}
