import { afterEach, describe, expect, it, vi } from "vitest";
import { compileIntelligentUI as compile } from "@/registry/honest-ai/generative/runtime/core/intelligent/compiler";
import { splitReply } from "@/registry/honest-ai/generative/runtime/core/intelligent/reply";
import { createIntelligentRuntime, type IntelligentRuntime } from "@/registry/honest-ai/generative/runtime/core/intelligent/runtime";
import { MAX_SOURCE, type IntelligentView, type IntelligentNode } from "@/registry/honest-ai/generative/runtime/core/intelligent/types";
import { intelligentExamples } from "@/components/docs/ai/playground/intelligent-examples";
import { createParser, generateIntelligentPrompt, generateSystemPrompt } from "@/registry/honest-ai/generative/runtime/core";
import chatSpec from "@/registry/honest-ai/generative/chat-spec.json";

const active: IntelligentRuntime[] = [];
const create = async (initial?: Record<string, unknown>) => {
  const vm = await createIntelligentRuntime(initial);
  active.push(vm);
  return vm;
};
afterEach(() => {
  for (const vm of active.splice(0)) vm.dispose();
  vi.unstubAllGlobals();
});

function find(view: IntelligentView, tag: string) {
  const nodes = [view.root];
  for (const node of nodes) {
    if (node.tag === tag) return node;
    nodes.push(...node.children.filter((n): n is IntelligentNode => typeof n !== "string"));
  }
}

const staged = [
  "const [n, setN] = useState(3)",
  '<card><stepper label="Guests" value={n} onChange={setN}/>',
  "---",
  "const cost = 60 / n",
  "---",
  '<text>Price <strong>{`$${cost.toFixed(2)}`}</strong> each</text>',
  '{[0,1].map(i => <button key={i} onClick={() => setN(v => v + i)}>{i > 0 ? "More" : "Keep"}</button>)}',
  '</card>',
].join("\n");

describe("the GenUI compiler", () => {
  it("executes the actual compact prompt examples and only advertises supported features", async () => {
    const standalone = generateIntelligentPrompt();
    expect(standalone).toContain("```genui");
    expect(standalone).not.toContain("```honestai");
    expect(standalone).not.toContain("<image");
    expect(standalone).not.toContain("<button action=");
    const actions = generateIntelligentPrompt(undefined, { actions: ["useEstimate", "bad name"] });
    expect(actions).toContain('<button action="useEstimate"');
    expect(actions).not.toContain("bad name");
    const instructions = generateIntelligentPrompt(chatSpec, { images: ["museum"] });
    expect(instructions).toContain('["museum"]');
    expect(instructions.length).toBeLessThan(generateSystemPrompt({ library: chatSpec }).length / 3);
    for (const name of Object.keys(chatSpec.components)) expect(instructions).toContain(name + "(");
    const parser = createParser(chatSpec.schema, "Stack");
    const blocks = splitReply(instructions, false).filter(part => part.kind !== "markdown");
    expect(blocks.filter(part => part.kind === "genui").length).toBeGreaterThanOrEqual(2);
    expect(blocks.filter(part => part.kind === "block").length).toBeGreaterThanOrEqual(2);
    for (const block of blocks) {
      if (block.kind === "genui") {
        const vm = await create();
        expect(vm.update(compile(block.text)!).root.children.length).toBeGreaterThan(0);
      } else {
        expect(parser.parse(block.text).meta.errors).toEqual([]);
      }
    }
  });

  it("uses explicit fences, keeps ordinary source examples inert and recognizes plain equations", () => {
    const example = "````md\n```genui\n<text>Example</text>\n```\n````";
    const legacy = 'root = Stack([TextContent("Ready")])';
    const body = ["E = mc²", example, "```jsx\n<button/>\n```", "~~~genui", staged, "~~~",
      "And a table", "```honestai", legacy, "```"].join("\n");
    expect(splitReply(body, false)).toEqual([
      { kind: "markdown", closed: true, text: expect.stringContaining(example) },
      { kind: "genui", closed: true, text: staged },
      { kind: "markdown", closed: true, text: "And a table" },
      { kind: "block", closed: true, text: legacy },
    ]);
    expect(splitReply("Ready\n```gen", true)).toEqual([{ kind: "markdown", closed: true, text: "Ready" }]);
  });

  it("accepts every character boundary, reveals the first control immediately, and keeps its edits", async () => {
    const vm = await create();
    let edited = false;
    let view: IntelligentView | undefined;
    const first = staged.indexOf("/>") + 2;
    for (let i = 0; i <= staged.length; i++) {
      const program = compile(staged.slice(0, i), { streaming: true });
      if (program) view = vm.update(program);
      const control = view && find(view, "stepper");
      if (i < first) expect(control).toBeUndefined();
      else {
        expect(control?.tag, String(i)).toBe("stepper");
        if (!edited) {
          view = vm.dispatch(control!.change!, 5);
          edited = true;
        }
        expect(view?.state.n).toBe(5);
      }
    }
    expect(find(vm.update(compile(staged)!), "strong")?.children).toEqual(["$12.00"]);
  });

  it("allows a prose heading and an interpolated amount with no wrapper around the button", async () => {
    const body = [
      "## Tickets", "```genui", "---", "const [n, setN] = useState(8)", "---",
      "${n * 3} raised", "<button onClick={() => setN(n + 1)}>Sell a ticket</button>", "```",
    ].join("\n");
    const parts = splitReply(body, false);
    expect(parts[0]).toMatchObject({ kind: "markdown", text: "## Tickets" });
    const vm = await create();
    const view = vm.update(compile(parts[1].text)!);
    expect(view.root.children.slice(0, 3).join("")).toBe("$24 raised");
    expect(vm.dispatch(find(view, "button")!.click!).root.children.slice(0, 3).join("")).toBe("$27 raised");
  });

  it.each([
    "return (\n  <Card><Button onClick={setN}>More</Button></Card>\n);",
    "return <Card><Button onClick={setN}>More</Button></Card>;",
    "<Card><Button onClick={setN}>More</Button></Card>;",
  ])("normalizes a React-style return and component casing without emitting punctuation %#", async source => {
    const prelude = "const [n, setN] = useState(1)\n";
    const canonical = compile(prelude + "<card><button onClick={setN}>More</button></card>");
    expect(compile(prelude + source)).toEqual(canonical);
    const vm = await create();
    for (let i = 0; i <= source.length; i++) {
      const program = compile(prelude + source.slice(0, i), { streaming: true });
      if (!program) continue;
      const view = vm.update(program);
      expect(view.root.children).toHaveLength(1);
      expect(find(view, "card")).toBeDefined();
    }
  });

  it("adapts inline event-style field reads inside the VM and leaves other setters scalar", async () => {
    const body = [
      'const [angle, setAngle] = useState(15)',
      'const [show, setShow] = useState(false)',
      'const [name, setName] = useState("")',
      'const [cost, setCost] = useState(0)',
      '<input type="range" value={angle} onChange={e => setAngle(parseFloat(e.target.value))}/>',
      '<input type="checkbox" checked={show} onChange={e => setShow(e.currentTarget.checked)}/>',
      '<input type="number" value={cost} onChange={e => setCost(e.target.valueAsNumber)}/>',
      '<input value={name} onChange={e => setName(e + " e.target.value")}/>',
    ].join("\n");
    const vm = await create();
    const nodes = vm.update(compile(body)!).root.children as IntelligentNode[];
    expect(nodes.map(n => n.tag)).toEqual(["slider", "checkbox", "input", "input"]);
    vm.dispatch(nodes[0].change!, -30.5);
    vm.dispatch(nodes[1].change!, true);
    vm.dispatch(nodes[2].change!, 2.05);
    expect(vm.dispatch(nodes[3].change!, "text").state)
      .toEqual({ angle: -30.5, show: true, cost: 2.05, name: "text e.target.value" });
  });

  it("keeps multiline JSX helpers, strings and comments in their JavaScript section", async () => {
    const source = [
      'const example = `ignore this markup',
      '<not-a-tag/>',
      '`',
      '/*',
      '<ignored/>',
      '*/',
      'const render = (n) => (',
      '  <row><strong>{n}</strong></row>',
      ')',
      'const decorate = n =>',
      '  <box>',
      '    {render(n)}',
      '  </box>',
      'const [n,setN] = useState(6); <card>{decorate(n)}</card>',
    ].join("\n");
    const vm = await create();
    for (let i = 0; i < source.indexOf("<card>"); i++)
      expect(compile(source.slice(0, i), { streaming: true })).toBeNull();
    expect(find(vm.update(compile(source)!), "strong")?.children).toEqual(["6"]);
  });

  it("repairs open tags, comments and quoted delimiters without evaluating a partial expression", async () => {
    const vm = await create();
    const body = '<box><text>Already &amp; ready</text>{/* note */}<text label=">">{`x > ${2 + 1}`}';
    const view = vm.update(compile(body)!);
    expect(find(view, "text")?.children).toEqual(["Already & ready"]);
    expect(JSON.stringify(view.root)).toContain("x > 3");
    expect(compile(body + "{bad(", { streaming: true })).toEqual(compile(body));
    expect(() => compile(body + "{bad(")).toThrow(/Unfinished/);
    expect(() => compile("<card><text>mismatch</card>")).toThrow("Unexpected closing tag");
    expect(() => compile("<text>Done</text>\n---\nconst n = 3")).toThrow("Close the JavaScript");
    expect(compile("<box><text>Done</text></oops>", { streaming: true })).toEqual(compile("<box><text>Done</text>"));
  });

  it.each([
    ["<script/>", "Unknown GenUI tag"],
    ["return (<Script/>);", "Unknown GenUI tag"],
    ["<Host.Element/>", "Unknown GenUI tag"],
    ['<image src="https://example.org"/>', "Unsupported property"],
    ['<image query={"dynamic"}/>', "literal search"],
    ["<button {...props}/>", "explicitly"],
    ["<button action={name}/>", "literal name"],
    ['<text style={{color:"red"}}/>', "Unsupported property"],
    ["<box>".repeat(33), "too many"],
    ["<text>" + "a".repeat(MAX_SOURCE), "too large"],
  ])("rejects invalid element or resource %#", (source, message) => {
    expect(() => compile(source)).toThrow(message);
  });

  it.each(intelligentExamples)("streams the $label gallery program in small slices", async ({ program }) => {
    const vm = await create();
    let count = 0;
    for (let i = 0; i < program.length; i += 31) {
      const partial = compile(program.slice(0, i), { streaming: true });
      if (partial) {
        vm.update(partial);
        count++;
      }
    }
    expect(count).toBeGreaterThan(3);
    expect(find(vm.update(compile(program)!), "card")).toBeDefined();
  });
});

describe("the isolated JavaScript runtime", () => {
  const counter = [
    "const [n, setN] = useState(5)",
    '<button onClick={() => setN(previous => previous + 1)}>Increment</button>',
    '<button onClick={() => { setN(99); throw Error("failed") }}>Fail</button>',
    '<metric label="Count" value={n}/>',
  ].join("\n");

  it("isolates answers from each other and from browser and server capabilities", async () => {
    const first = await create({ n: 21 });
    const second = await create();
    const program = compile(counter)!;
    expect(first.update(program).state.n).toBe(21);
    expect(second.update(program).state.n).toBe(5);
    expect(first.dispatch(0).state.n).toBe(22);
    expect(second.dispatch(0).state.n).toBe(6);
    const globals = ["window", "document", "fetch", "process", "require", "localStorage", "postMessage", "XMLHttpRequest", "WebSocket", "setTimeout"];
    const query = globals.map(name => "typeof " + name).join(", ");
    const inspect = compile("<text>{[" + query + "].join(',')}</text>")!;
    expect(find(second.update(inspect), "text")?.children).toEqual([globals.map(() => "undefined").join(",")]);
    first.dispose();
    expect(() => first.dispatch(0)).toThrow();
    expect(() => first.update(program)).toThrow(/disposed/);
    expect(() => first.dispose()).not.toThrow();
  });

  it("rejects runaway renders, oversized views and state without corrupting live handlers", async () => {
    const vm = await create();
    vm.update(compile(counter)!);
    expect(() => vm.update(compile("while (true) {}\n<text/>")!)).toThrow("time limit");
    expect(() => vm.update(compile('<box>{Array.from({length:601}, () => <text/>)}</box>')!)).toThrow("complex");
    expect(() => vm.update(compile('const [v] = useState("x".repeat(40000))\n<text/>')!)).toThrow(/state/);
    expect(() => vm.update(compile('<text>{"x".repeat(300000)}</text>')!)).toThrow(/too large/);
    expect(vm.dispatch(0).state.n).toBe(6);
    expect(() => vm.dispatch(1)).toThrow("could not run");
    expect(vm.dispatch(0).state.n).toBe(7);
  });

  it("bounds callback time, rolls back changes and can run a new program afterwards", async () => {
    const vm = await create();
    const source = 'const [v,setV] = useState(1)\n<button onClick={()=>{setV(2); for(;;){} }}>Start</button>';
    vm.update(compile(source)!);
    expect(() => vm.dispatch(0)).toThrow("time limit");
    expect(vm.update(compile(source + "<text>{v}</text>")!).state.v).toBe(1);
  });

  it("only refreshes untouched initializers in a source editor", async () => {
    const vm = await create();
    const program = (n: number) => compile(counter.replace("useState(5)", "useState(" + n + ")"))!;
    expect(vm.update(program(1)).state.n).toBe(1);
    expect(vm.update(program(2)).state.n).toBe(1);
    expect(vm.update(program(3), { refreshDefaults: true }).state.n).toBe(3);
    vm.dispatch(0);
    expect(vm.update(program(7), { refreshDefaults: true }).state.n).toBe(4);
  });

  it("reuses validated static subtrees while updating event handlers and changing marks", async () => {
    const vm = await create();
    const source = [
      "const [n, setN] = useState(1)",
      '<button onClick={() => setN(n + 1)}>Advance</button>',
      '<svg label="Position"><g><path d="M0 0 H50"/></g><circle cx={n}/></svg>',
      '<plot label="Samples" values={[1,2,3]}/>',
    ].join("\n");
    const first = vm.update(compile(source)!);
    const next = vm.dispatch(0);
    expect(find(next, "g")).toBe(find(first, "g"));
    expect(find(next, "plot")).toBe(find(first, "plot"));
    expect(find(next, "button")).toBe(find(first, "button"));
    expect(find(next, "svg")).not.toBe(find(first, "svg"));
    expect(find(next, "circle")?.props.cx).toBe(2);
    expect(find(first, "circle")?.props.cx).toBe(1);
    const changed = vm.update(compile(source.replace("n + 1", "n + 3"))!);
    expect(changed.root).toBe(next.root);
    expect(vm.dispatch(0).state.n).toBe(5);
  });

  it("checks data-only trees even when a server supplies the entire program", async () => {
    const vm = await create();
    expect(() => vm.update({ version: 1, queries: [], code: 'return {tag: "iframe", props:{}, children: []};' })).toThrow(/supported/);
    const view = vm.update(compile("<box>{[1,2].map(i => <text key={i}/>)}{[1,2].map(i => <text key={i}/>)}</box>")!);
    const keys = find(view, "box")?.children.map(child => (child as IntelligentNode).key);
    expect(new Set(keys).size).toBe(4);
  });
});

describe("editor examples", () => {
  it.each([[1736, "Same as week 1"], [1810, "1:14 slower than week 1"], [1710, "0:26 faster than week 1"]])(
    "updates the comparison when a 5K time is edited to %s seconds", async (seconds, expected) => {
      const vm = await create();
      const source = intelligentExamples.find(example => example.id === "running-times")!.program;
      const view = vm.update(compile(source.replace("1565", String(seconds)))!);
      expect(find(view, "badge")?.children.join("")).toBe(expected);
    },
  );

  it.each([
    [1, "Jan 1", "29° south"], [79, "Mar 20", "Due west"], [172, "Jun 21", "31° north"],
    [355, "Dec 21", "30° south"], [365, "Dec 31", "29° south"],
  ] as const)("computes a sunset bearing on day %s", async (day, date, direction) => {
    const vm = await create({ day });
    const source = intelligentExamples.find(example => example.id === "sunset")!.program;
    const view = vm.update(compile(source)!);
    expect(find(view, "slider")?.props.display).toBe(date);
    expect(find(view, "svg")?.props.label).toContain(direction);
  });
});

describe("daylight example", () => {
  it.each([
    [0, "Equinox", "12 h 7 min"],
    [70, "June", "24 h"],
    [70, "December", "0 h"],
    [-70, "June", "0 h"],
    [-70, "December", "24 h"],
  ] as const)("computes the daylight at %s° in %s", async (lat, season, result) => {
    const vm = await create({ lat, season });
    const source = intelligentExamples.find(example => example.id === "daylight")!.program;
    const view = vm.update(compile(source)!);
    expect(find(view, "text")?.children.join("")).toBe(result + " of daylight");
  });
});
