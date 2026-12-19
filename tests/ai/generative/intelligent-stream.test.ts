import { afterEach, describe, expect, it, vi } from "vitest";
import { compileIntelligentStream, createIntelligentCompiler } from "@/registry/honest-ai/generative/runtime/core/intelligent/stream";
import { compileIntelligentUI } from "@/registry/honest-ai/generative/runtime/core/intelligent/compiler";
import {
  applyIntelligentPatch, compiledReply, type WithCompiledReply, type CompiledReply,
  type IntelligentPatch, validImage,
} from "@/registry/honest-ai/generative/runtime/core/intelligent/patches";
import { openAIAdapter } from "@/registry/honest-ai/generative/runtime/headless/stream/adapters/openai-completions";
import { processStreamedMessage } from "@/registry/honest-ai/generative/runtime/headless/stream/processStreamedMessage";

const encode = (value: string) => new TextEncoder().encode(value);
const delta = (content: string) => `data: ${JSON.stringify({ choices: [{ delta: { content } }] })}\n\n`;
const done = "data: [DONE]\n\n";
const fence = "```";
const tags = '<card><image query="museum" alt="Exterior"/><text>日本語 🎨</text></card>';
const content = ["A guide", fence + "genui", tags, fence, "Enjoy."].join("\n");
const asset = { src: "/library/photo.webp", credit: "Museum" };

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

function manualSource() {
  let controller!: ReadableStreamDefaultController<Uint8Array>;
  const cancel = vi.fn();
  const stream = new ReadableStream<Uint8Array>({
    start(c) { controller = c; },
    cancel,
  });
  return {
    stream, cancel,
    send(text: string) { controller.enqueue(encode(text)); },
    end() { controller.close(); },
  };
}

describe("incremental compilation", () => {
  it("sends suffixes, freezes completed blocks, and matches full compilation at any chunk size", () => {
    const second = '<text>Two</text>';
    const body = [content, fence + "honestai", "root = Stack([])", fence, fence + "genui", second, fence].join("\n");
    for (const step of [1, 8, 37, 1000]) {
      const push = createIntelligentCompiler();
      let compiled: CompiledReply | undefined;
      const patches: IntelligentPatch[] = [];
      for (let i = 0; i < body.length; i += step) patches.push(...push(body.slice(i, i + step)));
      patches.push(...push("", true));
      for (const patch of patches) compiled = applyIntelligentPatch(compiled, patch);
      expect([...compiled!.blocks.keys()]).toEqual([1, 4]);
      expect(compiled!.blocks.get(1)).toEqual({
        size: tags.length, sourceId: expect.any(Number), complete: true, program: compileIntelligentUI(tags),
      });
      expect(compiled!.blocks.get(4)?.program).toEqual(compileIntelligentUI(second));
      if (step === 1) expect(patches.some(p => p.type === "program" && p.keep > 0)).toBe(true);
      expect(push("", true)).toEqual([]);
    }
  });

  it("leaves text and examples alone, then recovers after a bad block", () => {
    const push = createIntelligentCompiler();
    expect(push("Discuss genui.\n````md\n" + content + "\n````\n")).toEqual([]);
    expect(push("```genui\n<unknown/>\n```\n")).toEqual([]);
    expect(push("```genui\n<text>Works</text>\n```", true)).toMatchObject([{ type: "program", part: 2, complete: true }]);
  });

  it("does not certify an incomplete final expression just because its prefix compiled", () => {
    const push = createIntelligentCompiler();
    expect(push("```genui\n<text>Shown</text>{unfinished(")).toMatchObject([{ complete: false }]);
    expect(push("\n```", true)).toEqual([]);
  });

  it("ignores invalid, oversized and out-of-order patches", () => {
    const patch = createIntelligentCompiler()(content, true)[0];
    if (patch.type !== "program") throw Error("Expected program");
    expect(applyIntelligentPatch(undefined, { ...patch, keep: 4 })).toBeUndefined();
    const compiled = applyIntelligentPatch(undefined, { ...patch, complete: false });
    for (const change of [{ keep: -1 }, { part: -3 }, { size: 40000 }, { sourceId: -1 }, { append: "x".repeat(100000) }]) {
      expect(applyIntelligentPatch(compiled, { ...patch, ...change })).toBe(compiled);
    }
    const earlier = { ...patch, size: patch.size - 3, complete: false };
    expect(applyIntelligentPatch(compiled, earlier)).toBe(compiled);
    const complete = applyIntelligentPatch(compiled, patch);
    expect(applyIntelligentPatch(complete, { ...patch, complete: false })).toBe(complete);
    for (const src of ["javascript:void(0)", "data:image/svg+xml,abc", "//host/track", "http://host/", "/\\host"]) {
      expect(validImage({ src })).toBe(false);
      expect(applyIntelligentPatch(compiled, { type: "image", query: "museum", image: { src } })).toBe(compiled);
    }
  });
});

describe("Chat Completions transport", () => {
  it("delivers resolved images before the next token, once per unique query", async () => {
    const upstream = manualSource();
    const image = Promise.withResolvers<typeof asset>();
    const resolveImage = vi.fn(() => image.promise);
    const reader = compileIntelligentStream(upstream.stream, { resolveImage }).getReader();
    const read = async () => new TextDecoder().decode((await reader.read()).value);
    upstream.send(delta('```genui\n<card><image query="museum"'));
    expect(await read()).toContain("choices");
    expect(await read()).toContain('"queries":[]');
    expect(resolveImage).not.toHaveBeenCalled();
    upstream.send(delta(' alt="Wall"/>'));
    expect(await read()).toContain("choices");
    expect(await read()).toContain('"program"');
    expect(resolveImage).toHaveBeenCalledWith("museum", expect.any(AbortSignal));
    image.resolve(asset);
    expect(await read()).toContain(asset.src);
    upstream.send(delta('<image query="museum"/></card>\n```') + done);
    upstream.end();
    const events = [];
    for (;;) {
      const result = await reader.read();
      if (result.done) break;
      events.push(new TextDecoder().decode(result.value));
    }
    expect(events.at(-1)).toBe(done);
    expect(resolveImage).toHaveBeenCalledOnce();
    expect(upstream.stream.locked).toBe(false);
  });

  it("preserves split Unicode, SSE fields, usage and history while attaching programs to the message", async () => {
    vi.stubGlobal("requestAnimationFrame", () => 1);
    vi.stubGlobal("cancelAnimationFrame", () => {});
    const body = ": ping\r\n\r\nid: 4\r\nevent: message\r\ndata: {\"choices\":\r\ndata: " +
      JSON.stringify([{ delta: { content } }]) + '}\r\n\r\n' +
      'data: {"choices":[{"finish_reason":"stop"}]}\n\n' +
      'data: {"choices":[],"usage":{"total_tokens":51}}\n\n' + done.trim();
    const bytes = encode(body);
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        for (const byte of bytes) controller.enqueue(Uint8Array.of(byte));
        controller.close();
      },
    });
    const response = new Response(compileIntelligentStream(stream, { resolveImage: async () => asset }));
    const wire = response.clone().text();
    const createMessage = vi.fn();
    const updateMessage = vi.fn();
    const message = await processStreamedMessage({ response, adapter: openAIAdapter(), createMessage, updateMessage });
    expect(message).toMatchObject({ role: "assistant", content });
    expect(createMessage).toHaveBeenCalledOnce();
    expect(updateMessage).toHaveBeenLastCalledWith(message);
    const patches = (message as WithCompiledReply)[compiledReply]!;
    expect(patches.blocks.get(1)?.program).toEqual(compileIntelligentUI(tags));
    expect(patches.images.get("museum")).toEqual(asset);
    expect(JSON.stringify(message)).not.toContain("library/photo");
    expect(JSON.stringify(message)).not.toContain("__ui");
    expect(await wire).toContain("id: 4\r\nevent: message");
    expect(await wire).toContain('"total_tokens":51');
    expect((await wire).trim().endsWith("[DONE]")).toBe(true);
  });

  it.each([false, true])("handles single-newline deltas and ends on DONE without an upstream close (compiled = %s)", async compiled => {
    const upstream = manualSource();
    const response = new Response(compiled ? compileIntelligentStream(upstream.stream) : upstream.stream);
    upstream.send(delta("A ").trimEnd() + "\n" + delta(content).trimEnd() + "\n" + done.trimEnd() + "\n");
    let text = "";
    let patches = 0;
    for await (const event of openAIAdapter().parse(response)) {
      if (event.type === "TEXT_MESSAGE_CONTENT") text += event.delta;
      if (event.type === "CUSTOM") patches++;
    }
    expect(text).toBe("A " + content);
    expect(patches > 0).toBe(compiled);
    expect(upstream.cancel).toHaveBeenCalledOnce();
    expect(upstream.stream.locked).toBe(false);
  });

  it("aborts outstanding lookups and cancels upstream work when the client stops", async () => {
    const upstream = manualSource();
    let signal: AbortSignal | undefined;
    const reader = compileIntelligentStream(upstream.stream, {
      resolveImage: (_query, s) => {
        signal = s;
        return new Promise(() => {});
      },
    }).getReader();
    upstream.send(delta(content));
    await reader.read();
    await reader.read();
    expect(signal?.aborted).toBe(false);
    await reader.cancel();
    expect(signal?.aborted).toBe(true);
    expect(upstream.cancel).toHaveBeenCalledOnce();
    expect(upstream.stream.locked).toBe(false);
  });

  it("keeps useful prose and limits image work when a resolver stalls, fails, or returns a bad URL", async () => {
    vi.useFakeTimers();
    const upstream = manualSource();
    const resolveImage = vi.fn(async (q: string) => {
      if (q === "0") return new Promise<never>(() => {});
      if (q === "1") throw Error("private details");
      return { src: "javascript:void(0)" };
    });
    const many = Array.from({ length: 10 }, (_, i) => `<image query="${i}"/>`).join("");
    const text = new Response(compileIntelligentStream(upstream.stream, { resolveImage })).text();
    upstream.send(delta("Useful prose\n```genui\n" + many + "\n```") + done);
    upstream.end();
    await vi.advanceTimersByTimeAsync(1600);
    expect(await text).toContain("Useful prose");
    expect(await text).not.toMatch(/private details|javascript:/);
    expect((await text).match(/"image":null/g)?.length).toBe(5);
    expect(resolveImage).toHaveBeenCalledTimes(6);
    expect(vi.getTimerCount()).toBe(0);
  });
});
