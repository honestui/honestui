// A host can render the same data tree in a worker or its own view layer.
// Keep the VM lazy and this entry free of React, the compiler, and the catalog.
export {
  createIntelligentRuntime,
  type IntelligentEventValue,
  type IntelligentRuntime,
} from "./honest-ai/registry/generative/runtime/core/intelligent/runtime.js"
export type {
  IntelligentImage,
  IntelligentNode,
  IntelligentProgram,
  IntelligentState,
  IntelligentView,
} from "./honest-ai/registry/generative/runtime/core/intelligent/types.js"
export {
  applyIntelligentPatch,
  type CompiledReply,
  type IntelligentPatch,
} from "./honest-ai/registry/generative/runtime/core/intelligent/patches.js"
export { splitReply, type ReplyPart } from "./honest-ai/registry/generative/runtime/core/intelligent/reply.js"
