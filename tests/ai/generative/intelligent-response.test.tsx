// @vitest-environment jsdom
import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  IntelligentResponse, IntelligentUI, honestLibrary, type IntelligentState,
} from "@/registry/honest-ai/generative";
import { replyBlocks, replyPrograms, replyText } from "@/registry/honest-ai/generative/chat";
import { compileIntelligentUI } from "@/registry/honest-ai/generative/runtime/core/intelligent/compiler";
import { createIntelligentCompiler } from "@/registry/honest-ai/generative/runtime/core/intelligent/stream";
import { applyIntelligentPatch } from "@/registry/honest-ai/generative/runtime/core/intelligent/patches";

const source = [
  "const [n, setN] = useState(1)",
  "<button onClick={() => setN(n + 1)}>Count {n}</button>",
].join("\n");
const wrap = (code: string) => ["```genui", code, "```"].join("\n");
const full = ["A **counter**", wrap(source), "And another", wrap(source)].join("\n\n");
let root: Root;
let el: HTMLDivElement;

async function mount(node: React.ReactNode) {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  el = document.createElement("div");
  document.body.append(el);
  root = createRoot(el);
  await React.act(async () => root.render(node));
}

// Both the renderer and the WASM module load on demand.
async function ready(count = 1) {
  await vi.waitFor(async () => {
    await React.act(async () => { await new Promise(resolve => setTimeout(resolve, 5)); });
    expect(el.querySelectorAll('[data-slot="intelligent-ui"] button')).toHaveLength(count);
  }, { timeout: 3000, interval: 5 });
}

afterEach(async () => {
  await React.act(async () => root?.unmount());
  el?.remove();
  vi.unstubAllGlobals();
});

describe("standalone replies", () => {
  it("renders Markdown and independent programs, restores state, and reports only user changes", async () => {
    const saved: Record<number, IntelligentState> = { 1: { n: 8 } };
    const onState = vi.fn();
    await mount(
      <IntelligentResponse content={full} blockProps={part => ({
        initialState: saved[part], onStateUpdate: state => onState(part, state),
      })} />,
    );
    await ready(2);
    expect(el.querySelector("strong")?.textContent).toBe("counter");
    const buttons = [...el.querySelectorAll<HTMLButtonElement>('[data-slot="intelligent-ui"] button')];
    expect(buttons.map(button => button.textContent)).toEqual(["Count 8", "Count 1"]);
    expect(onState).not.toHaveBeenCalled();
    await React.act(async () => buttons[1].click());
    expect(buttons.map(button => button.textContent)).toEqual(["Count 8", "Count 2"]);
    expect(onState.mock.calls).toEqual([[3, { n: 2 }]]);
  });

  it("keeps examples inert when code is disabled or a library opts out", async () => {
    await mount(<IntelligentResponse content={full} intelligentUI={false} />);
    expect(el.querySelector('[data-slot="intelligent-ui"]')).toBeNull();
    expect(el.textContent).toContain("useState");
    await React.act(async () => root.render(<IntelligentResponse content={full} rendererProps={{ library: honestLibrary }} />));
    expect(el.querySelector('[data-slot="intelligent-ui"]')).toBeNull();
    await React.act(async () => root.render(<IntelligentResponse content={full} rendererProps={{ library: honestLibrary }} intelligentUI />));
    await ready(2);
  });

  it("keeps nested fences inside the source preview when GenUI is disabled", async () => {
    const content = ["~~~genui", "<text>", "```", "[example](https://example.com)", "```", "</text>", "~~~"].join("\n");
    await mount(<IntelligentResponse content={content} intelligentUI={false} />);
    expect(el.querySelector("a")).toBeNull();
    expect(el.textContent).toContain("[example](https://example.com)");
  });

  it("renders a comparison with real headers, calculated cells and working controls in cells", async () => {
    const source = [
      'const [n, setN] = useState(2)',
      '<form action="ignored"><h2>Estimate</h2>',
      '<table label="Cost"><tr><th>Item</th><th>Price</th></tr>',
      '<Row><th>Boxes</th><Col value={n * 5} unit="USD"/></Row>',
      '<tr><td><button onClick={() => setN(n + 1)}>Another</button></td><td>{n}</td></tr>',
      '</table><p>Count <b>{n}</b></p></form>',
    ].join("\n");
    await mount(<IntelligentResponse content={wrap(source)} />);
    await ready();
    expect(el.querySelector("form")).toBeNull();
    expect(el.querySelector('[role="heading"]')?.textContent).toBe("Estimate");
    const table = el.querySelector('table[aria-label="Cost"]')!;
    expect(table.querySelectorAll('thead th[scope="col"]')).toHaveLength(2);
    expect(table.querySelector('tbody th[scope="row"]')?.textContent).toBe("Boxes");
    expect(table.querySelector("td")?.textContent).toBe("10 USD");
    await React.act(async () => table.querySelector("button")!.click());
    expect(table.querySelector("td")?.textContent).toBe("15 USD");
    expect(el.querySelector("strong")?.textContent).toBe("3");
  });

  it("keeps keyed table controls attached to their row after reordering", async () => {
    const body = [
      'const [reverse, setReverse] = useState(false)',
      'const names = reverse ? ["B","A"] : ["A","B"]',
      '<table><tbody>{names.map(name => <tr key={name}><th>{name}</th>',
      '<td><button onClick={() => setReverse(!reverse)}>Move {name}</button></td></tr>)}</tbody></table>',
    ].join("\n");
    await mount(<IntelligentUI source={body} />);
    await ready(2);
    const [a, b] = el.querySelectorAll("button");
    await React.act(async () => a.click());
    const next = el.querySelectorAll("button");
    expect(next[0]).toBe(b);
    expect(next[1]).toBe(a);
  });

  it("requires an approved, explicitly clicked host action on the current complete revision", async () => {
    const pending = Promise.withResolvers<void>();
    const run = vi.fn(() => pending.promise);
    const actions = new Map([["useEstimate", { label: "Use estimate", run }]]);
    const program = [
      "const [n, setN] = useState(3)",
      "<button onClick={() => setN(n + 1)}>More</button>",
      '<button action="useEstimate" label="Wrong" value={n * 12}>Pretend</button>',
      '<button action="unregistered" value={n}/>',
      '<button action="useEstimate" value={{secret:true}}/>',
      '<checkbox label="Nested"><box><button action="useEstimate" value="nested"/></box></checkbox>',
    ].join("\n");
    await mount(<IntelligentUI source={program} />);
    await ready();
    const more = el.querySelector("button")!;
    expect(el.textContent).not.toMatch(/Wrong|Pretend|Use estimate/);
    await React.act(async () => root.render(<IntelligentUI source={program} actions={actions} isStreaming />));
    await React.act(async () => more.click());
    expect(run).not.toHaveBeenCalled();
    expect(el.textContent).not.toContain("Use estimate");
    await React.act(async () => root.render(<IntelligentUI source={program} actions={actions} />));
    await ready(2);
    const action = el.querySelectorAll("button")[1];
    expect(action.textContent).toBe("Use estimate");
    await React.act(async () => action.click());
    expect(run).toHaveBeenCalledExactlyOnceWith(48);
    expect(action.disabled).toBe(true);
    await React.act(async () => action.click());
    expect(run).toHaveBeenCalledOnce();
    await React.act(async () => pending.reject(new Error("sensitive debug info")));
    expect(action.disabled).toBe(false);
    expect(el.querySelector('[role="alert"]')?.textContent).toContain("couldn’t be completed");
    expect(el.textContent).not.toContain("sensitive");
    await React.act(async () => root.render(<IntelligentUI source={program + "<iframe/>"} actions={actions} />));
    await ready();
    expect(el.querySelector("button")).toBe(more);
    expect(el.textContent).not.toContain("Use estimate");
  });

  it("uses a compiled block and falls back to source when the saved content changes", async () => {
    const program = compileIntelligentUI(source)!;
    const compiled = applyIntelligentPatch(undefined, {
      type: "program", part: 0, size: 1, complete: true, keep: 0, append: program.code, queries: [],
    });
    await mount(<IntelligentResponse compiled={compiled} content={wrap("?")} />);
    await ready();
    await React.act(async () => root.render(<IntelligentResponse compiled={compiled} content={wrap("<text>Edited</text>")} />));
    await vi.waitFor(() => expect(el.textContent).toBe("Edited"));
  });

  it("discards a cached program after a same-length edit and preserves the local value", async () => {
    const patch = createIntelligentCompiler()(wrap(source), true)[0];
    const compiled = applyIntelligentPatch(undefined, patch);
    await mount(<IntelligentResponse compiled={compiled} content={wrap(source)} />);
    await ready();
    const button = el.querySelector("button")!;
    await React.act(async () => button.click());
    expect(button.textContent).toBe("Count 2");
    const edited = source.replace("Count", "Total");
    await React.act(async () => root.render(<IntelligentResponse compiled={compiled} content={wrap(edited)} />));
    await vi.waitFor(() => expect(button.textContent).toBe("Total 2"));
  });

  it("recovers a stopped reply from storage and clears its diagnostic after completion", async () => {
    const report = vi.fn();
    const show = (tail: string) => <IntelligentUI source={source + tail} onError={e => report(e)} />;
    await mount(show("<text>{n +"));
    await ready();
    expect(report).toHaveBeenLastCalledWith(expect.stringContaining("Unfinished"));
    expect(el.querySelector("details")).not.toBeNull();
    await React.act(async () => el.querySelector("button")!.click());
    expect(el.querySelector("button")?.textContent).toBe("Count 2");
    await React.act(async () => root.render(show("<text>{n + 2}</text>")));
    await vi.waitFor(() => expect(el.querySelector("details")).toBeNull());
    expect(el.textContent).toBe("Count 24");
    expect(report).toHaveBeenLastCalledWith(null);
  });

  it("returns both source formats in order and keeps regular code in copied prose", () => {
    const example = ["```jsx", "<text>Example</text>", "```"].join("\n");
    const catalog = 'root = Stack([TextContent("done")])';
    const content = [example, wrap(source), "```honestai", catalog, "```"].join("\n");
    expect(replyBlocks(content)).toEqual([{ format: "genui", source }, { format: "honestai", source: catalog }]);
    expect(replyPrograms(content)).toEqual([source, catalog]);
    expect(replyText(content)).toBe(example);
  });
});
