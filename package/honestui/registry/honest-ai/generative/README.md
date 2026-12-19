# Honest AI Generative UI

A reply can contain Markdown, local interactive programs in `genui` fences, and
component programs in `honestai` fences. A plain answer needs no markup. Try
the [playground](https://www.honestui.com/docs/ai/generative/playground) or the
[interactive examples](https://www.honestui.com/docs/ai/generative/gallery).

## Entry points

| Task | Export |
| --- | --- |
| Display one answer | `IntelligentResponse` from `./index` |
| Display one JSX program | `IntelligentUI` from `./runtime/react` |
| Display a catalog program | `Renderer` with `honestLibrary` or `honestChatLibrary` |
| Run a conversation | `GenerativeChat` and the transport adapters in `./chat` |
| Drive a custom view layer | `createIntelligentRuntime` from `./runtime/core/intelligent/runtime` or `honestui/genui/runtime` |
| Prompt a model | `generateIntelligentPrompt` in `./runtime/core` |
| Compile text or Chat Completions events | `compileIntelligentUI`, `createIntelligentCompiler` and `compileIntelligentStream` in `./runtime/server` |

```tsx
"use client"

import { IntelligentUI } from "@/lib/generative"

export function Estimate() {
  return <IntelligentUI source={`
const [seats, setSeats] = useState(4)
<stepper label="Seats" min={1} max={12} value={seats} onChange={setSeats}/>
<metric label="Total at $25 per seat" value={"$" + seats * 25}/>
`} />
}
```

Pass the body of the fence as `source`. For a full message, pass the Markdown
to `IntelligentResponse` as `content` and set `isStreaming` until it ends.
Keep the React key stable for the lifetime of that message. Save local state
with `blockProps`, scoped to the message ID and part number. Generated
programs can read their own initial state, so only restore intended values.

## How an interactive block works

- `runtime/core/intelligent/reply.ts` separates explicit fences. Code samples
  in ordinary fences stay text. `honestai` retains the `]]>honestai:` storage marker.
- `compiler.ts` parses declarations and JSX with Acorn. A complete start tag
  can render immediately. Use a pair of standalone `---` lines to introduce
  more JavaScript after earlier elements. The server only compiles.
- `stream.ts` adds incremental programs and optional image results to
  Chat Completions SSE. Use `openAIAdapter()` to read them. Supply an
  application-owned image resolver or a local `IntelligentImageContext`.
  The original Markdown remains sufficient for replay.
- `runtime/react/IntelligentUI.tsx` loads QuickJS WebAssembly on demand.
  Each block has its own context. Revisions preserve named state and can
  replace a working view only after validation. Handlers receive scalar
  values. The VM has no access to page, storage, network or timer APIs.
- `renderers/intelligent` draws the data tree with React, Honest UI and
  restricted SVG. Inputs and plots have keyboard controls. Playback starts
  only on a reader's action. The platform-independent tree is also available
  from `createIntelligentRuntime`. Dispose a manually created runtime on unmount.

The compiler limits each block to 32,768 source characters. The runtime
limits heap, stack, execution time, state and view size. A restrictive CSP may
need `'wasm-unsafe-eval'` in `script-src`. See the
[runtime limits](https://www.honestui.com/docs/ai/generative/intelligent#runtime-limits).
Never execute a compiled program in the host JavaScript environment.

## Catalog and chat

- `runtime/core` also owns Honest AI Lang parsing, validation, expressions,
  reactive state and the stored-message protocol. `spec.json` and
  `chat-spec.json` are generated, server-safe library descriptions.
- `catalog` contains component contracts. `renderers` contains their React
  implementations. `runtime/react` provides rendering, forms and hooks.
- `runtime/headless` manages threads, storage and transport.
  `runtime/observability` has a local event bus with no automatic remote sink.
  `runtime/server` provides provider-specific validation and optional repair.
- `response.tsx` shares the reply renderer between standalone and chat use.
  `chat.tsx` adds a composer, message history and tool activity.

Set `intelligentUI={false}` to show GenUI source without running it. Custom
libraries opt in explicitly. `HtmlVisual` is a separate optional component
of the chat catalog. It runs completed HTML in sandboxed frames with no
same-origin privileges. A strict host CSP can disable it, and page policy
cannot block WebRTC. Remove that component as well to disallow generated
scripts. Keep credentials and action authorization on the server.

`ArtifactPortalTarget` keeps an open artifact within the reply's React tree.
Written edits persist in local storage for up to 30 days. Use
`useArtifactEditCleanup()` with a custom chat and call `clearArtifactEdits()`
on sign-out. Applications supply model endpoints, repair functions, protected
actions and persistent storage.

## Verification

- `npm run test:ai` runs the runtime, adapter, gallery and transport suites.
- `npm run test:e2e -- tests/e2e/ai/intelligent-ui` exercises the browser UI.
- `npm run ai:spec` regenerates the catalog specs.
- `npm run ai:sync` updates the package copies. `npm run ai:check` verifies
  source parity, registry dependencies and standalone compilation.
- `npm run verify:site` checks the site and builds it for production.

Honest AI maintains this local React source. The catalog runtime includes
code from Thesys snapshot `066a1f535012413587ecfe4bc5fdbf9ad19ef990`.
Retain the MIT notice in `LICENSE` with redistributed source.
