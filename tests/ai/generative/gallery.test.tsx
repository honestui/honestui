import { describe, expect, it } from "vitest";
import { honestChatLibrary } from "@/registry/honest-ai/generative";
import { createParser } from "@/registry/honest-ai/generative/runtime/core";
import { compileIntelligentUI } from "@/registry/honest-ai/generative/runtime/core/intelligent/compiler";
import { createIntelligentRuntime } from "@/registry/honest-ai/generative/runtime/core/intelligent/runtime";
import { gallerySamples, sampleProgram } from "@/components/docs/ai/generative-gallery/samples";

describe("generative gallery samples", () => {
  const parser = createParser(honestChatLibrary.toJSONSchema(), "Stack");
  it.each(Object.keys(gallerySamples))("%s parses with no errors", async (id) => {
    const program = sampleProgram(gallerySamples[id].reply);
    expect(program).not.toBe("");
    if (gallerySamples[id].format === "genui") {
      const vm = await createIntelligentRuntime();
      try {
        const view = vm.update(compileIntelligentUI(program)!);
        expect(view.root.children[0]).toMatchObject({ tag: "card" });
      } finally {
        vm.dispose();
      }
      return;
    }
    const result = parser.parse(program);
    expect(result.meta.errors).toEqual([]);
    expect(result.root?.typeName).toBe("Stack");
  });
});
