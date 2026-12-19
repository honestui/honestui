import type { QuickJSContext, QuickJSWASMModule } from "quickjs-emscripten-core";
import {
  MAX_CODE, MAX_DEPTH, MAX_NODES, primitives,
  type IntelligentNode, type IntelligentProgram, type IntelligentState, type IntelligentView,
} from "./types";

const MAX_JSON = 256_000;
const MAX_STATE = 32_768;

let loading: Promise<QuickJSWASMModule> | undefined;

/** The WebAssembly module is shared. Heaps, closures and state never are. */
function loadVM() {
  // Keep the bytes in a cacheable .wasm asset. Optimizers can rewrite the
  // single-file variant's binary template literal into invalid JS escapes.
  return loading ??= Promise.all([
    import("quickjs-emscripten-core"),
    import("@jitl/quickjs-wasmfile-release-sync"),
  ]).then(([core, variant]) => core.newQuickJSWASMModuleFromVariant(variant.default))
    .catch((error) => { loading = undefined; throw error; });
}

// This entire string runs inside QuickJS. No host functions or handles are
// registered. The only bridge is a bounded JSON snapshot and scalar events.
const bootstrap = `
"use strict";
let handlers = [];
let rendering = false;
const state = Object.create(null);
function useState(name, initial) {
  if (typeof name !== "string") throw Error("Destructure useState into a value and setter.");
  if (!(name in state)) state[name] = typeof initial === "function" ? initial() : initial;
  return [state[name], value => {
    if (rendering) throw Error("Update state in an event handler.");
    state[name] = typeof value === "function" ? value(state[name]) : value;
  }];
}
function register(fn) {
  if (typeof fn === "function") return handlers.push(fn) - 1;
}
function __asEvent(fn) {
  return value => {
    const target = { value, checked: value === true, valueAsNumber: typeof value === "number" ? value : NaN };
    return fn({ target, currentTarget: target });
  };
}
function __ui(tag, { key, onClick, onChange, ...props }, ...items) {
  const children = !items.length ? items : items.flat(Infinity)
    .filter(v => v != null && typeof v !== "boolean")
    .map(v => typeof v === "object" ? v : String(v));
  return { tag, key: key == null ? undefined : String(key), props, children,
    click: register(onClick), change: register(onChange) };
}
function draw() {
  handlers = [];
  rendering = true;
  const root = answer();
  rendering = false;
  return JSON.stringify({ root, state });
}
function dispatch(id, value) {
  handlers[id](value);
  return draw();
}
`;

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function eventId(value: unknown) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : undefined;
}

function sameProps(before: Record<string, unknown>, after: Record<string, unknown>) {
  const keys = Object.keys(after);
  if (keys.length !== Object.keys(before).length) return false;
  for (const key of keys) {
    const a = before[key], b = after[key];
    if (a === b) continue;
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length ||
        a.some((item, i) => item !== b[i])) return false;
  }
  return true;
}

/** Treat VM output as untrusted even when a trusted server compiled it. */
function readView(json: string, previous?: IntelligentView): IntelligentView {
  if (json.length > MAX_JSON) throw new RangeError("The generated view is too large.");
  const data: unknown = JSON.parse(json);
  if (!record(data) || !record(data.state) || JSON.stringify(data.state).length > MAX_STATE)
    throw new Error("Invalid or oversized interface state.");
  let nodes = 0;

  function readNode(value: unknown, depth: number, before?: IntelligentNode, siblings?: Map<string, number>): IntelligentNode {
    if (++nodes > MAX_NODES || depth > MAX_DEPTH) throw new RangeError("The generated view is too complex.");
    if (!record(value) || typeof value.tag !== "string" || !primitives.has(value.tag) ||
        !record(value.props) || !Array.isArray(value.children)) {
      throw new Error("Expected a supported GenUI element or text.");
    }
    // Scope equal keys from independently flattened JSX arrays to their occurrence.
    let key = typeof value.key === "string" ? value.key : undefined;
    if (key !== undefined && siblings) {
      const index = siblings.get(key) ?? 0;
      siblings.set(key, index + 1);
      key = `${index}:${key}`;
    }
    const old = before?.tag === value.tag && before.key === key ? before : undefined;
    const click = eventId(value.click);
    const change = eventId(value.change);
    const props = value.props;
    let identical = old !== undefined && old.click === click && old.change === change &&
      old.children.length === value.children.length;
    let occurrences: Map<string, number> | undefined;
    const children = value.children.map((child, i) => {
      const prior = old?.children[i];
      const next = typeof child === "string" ? child : readNode(
        child, depth + 1, typeof prior === "string" ? undefined : prior, occurrences ??= new Map(),
      );
      if (next !== prior) identical = false;
      return next;
    });
    // Only reuse a subtree after validating the entire new snapshot. Static
    // drawings and controls keep their identity across updates to other parts.
    if (identical && old && sameProps(old.props, props)) return old;
    return { tag: value.tag, key, props, click, change, children };
  }
  return { root: readNode(data.root, 1, previous?.root), state: data.state };
}

export type IntelligentEventValue = number | string | boolean | null;
export interface IntelligentRuntime {
  /** Editors may refresh untouched defaults when a declaration changes. */
  update: (program: IntelligentProgram, options?: { refreshDefaults?: boolean }) => IntelligentView;
  dispatch: (id: number, value?: IntelligentEventValue) => IntelligentView;
  dispose: () => void;
}

/** One runtime per answer block. Dispose it when the answer leaves the screen. */
export async function createIntelligentRuntime(initialState: IntelligentState = {}): Promise<IntelligentRuntime> {
  const quickJS = await loadVM();
  let active: QuickJSContext | undefined;
  let lastProgram: IntelligentProgram | undefined;
  let lastView: IntelligentView | undefined;
  const edited = new Set(Object.keys(initialState));
  let disposed = false;

  function run(context: QuickJSContext, code: string): IntelligentView {
    const deadline = performance.now() + 35;
    context.runtime.setInterruptHandler(() => performance.now() >= deadline);
    const result = context.evalCode(code, "answer.js", { type: "global" });
    if (result.error) {
      result.error.dispose();
      throw new Error(performance.now() >= deadline
        ? "The interface exceeded its time limit."
        : "The interface could not run. Check the variable names, values and handlers.");
    }
    try {
      if (context.typeof(result.value) !== "string") throw new Error("Invalid interface result.");
      return readView(context.getString(result.value), lastView);
    } finally {
      result.value.dispose();
    }
  }

  function update(program: IntelligentProgram, { refreshDefaults = false } = {}): IntelligentView {
    if (disposed) throw new Error("This interface has been disposed.");
    if (program.version !== 1 || typeof program.code !== "string" || program.code.length > MAX_CODE)
      throw new Error("Invalid GenUI program.");
    if (active && lastView && program.code === lastProgram?.code) return lastView;
    const state = lastView?.state ?? initialState;
    const saved = JSON.stringify(refreshDefaults
      ? Object.fromEntries(Object.entries(state).filter(([key]) => edited.has(key)))
      : state);
    if (saved.length > MAX_STATE) throw new RangeError("This state is too large.");
    const context = quickJS.newContext();
    context.runtime.setMemoryLimit(8 * 1024 * 1024);
    context.runtime.setMaxStackSize(384 * 1024);
    try {
      // Build each revision on a fresh heap. A failed revision cannot corrupt
      // the visible controls or their callbacks while the next chunk arrives.
      const view = run(context, `${bootstrap}
        Object.assign(state, JSON.parse(${JSON.stringify(saved)}));
        function answer() { ${program.code}\n }
        draw();`);
      active?.dispose();
      active = context;
      lastView = view;
      lastProgram = program;
      return view;
    } catch (error) {
      context.dispose();
      throw error;
    }
  }

  return {
    update,
    dispatch(id, value = null) {
      if (disposed || !lastProgram || !Number.isSafeInteger(id) || id < 0)
        throw new Error("Unknown interface event.");
      if (!active) update(lastProgram);
      try {
        const next = run(active!, `dispatch(${id}, ${JSON.stringify(value)});`);
        for (const [key, field] of Object.entries(next.state)) {
          if (JSON.stringify(field) !== JSON.stringify(lastView?.state[key])) edited.add(key);
        }
        lastView = next;
        return next;
      } catch (error) {
        // Discard partial state writes. The next event restores the last valid view.
        active?.dispose();
        active = undefined;
        throw error;
      }
    },
    dispose() {
      active?.dispose();
      active = undefined;
      disposed = true;
    },
  };
}
