import { MAX_CODE, MAX_IMAGES, MAX_SOURCE, type IntelligentImage, type IntelligentProgram } from "./types";

export type IntelligentPatch =
  | { type: "program"; part: number; size: number; sourceId?: number; complete: boolean; keep: number; append: string; queries: string[] }
  | { type: "image"; query: string; image: IntelligentImage | null };

export interface CompiledReply {
  blocks: Map<number, { program: IntelligentProgram; size: number; sourceId?: number; complete: boolean }>;
  images: Map<string, IntelligentImage | null>;
}

// Stay on the in-memory message across immutable store updates. JSON storage
// and model history only need the original Markdown and source.
export const compiledReply = Symbol("honestai.compiledReply");
export type WithCompiledReply = { [compiledReply]?: CompiledReply };

// A cache key for edits with the same character count. This avoids sending a
// second copy of the source over the wire. Programs still go through the VM.
export function sourceIdFor(text: string, size = text.length) {
  let id = 5381;
  for (let i = 0; i < size; i++) id = Math.imul(id, 33) ^ text.charCodeAt(i);
  return id >>> 0;
}

export function validImage(image: IntelligentImage) {
  return typeof image?.src === "string" && image.src.length <= 2048 &&
    /^(?:https:\/\/|\/(?![\/\\]))[^\s\\]+$/.test(image.src) &&
    (image.credit === undefined || (typeof image.credit === "string" && image.credit.length <= 300)) &&
    [image.width, image.height].every(n => n === undefined || (Number.isInteger(n) && n > 0 && n <= 16_384));
}

export function applyIntelligentPatch(
  previous: CompiledReply | undefined,
  patch: IntelligentPatch,
): CompiledReply | undefined {
  if (patch?.type === "image") {
    if (typeof patch.query !== "string" || patch.query.length > 160 ||
        (patch.image !== null && !validImage(patch.image)) ||
        (previous?.images.size ?? 0) >= MAX_IMAGES) return previous;
    return {
      blocks: previous?.blocks ?? new Map(),
      images: new Map(previous?.images).set(patch.query, patch.image),
    };
  }
  if (patch?.type !== "program") return previous;
  const { part, size, sourceId, complete, keep, append, queries } = patch;
  const entry = previous?.blocks.get(part);
  const old = entry?.program.code ?? "";
  if (typeof complete !== "boolean" || !Number.isInteger(part) || part < 0 || part > 512 ||
      !Number.isInteger(size) || size < 0 || size > MAX_SOURCE ||
      (sourceId !== undefined && (!Number.isInteger(sourceId) || sourceId < 0 || sourceId > 0xffffffff)) ||
      entry?.complete || (entry && size < entry.size && !complete) ||
      !Number.isInteger(keep) || keep < 0 || keep > old.length ||
      typeof append !== "string" || append.length + keep > MAX_CODE ||
      !Array.isArray(queries) || queries.length > MAX_IMAGES ||
      queries.some(q => typeof q !== "string" || q.length > 160)) return previous;
  const program: IntelligentProgram = { version: 1, code: old.slice(0, keep) + append, queries };
  return {
    blocks: new Map(previous?.blocks).set(part, { program, size, sourceId, complete }),
    images: previous?.images ?? new Map(),
  };
}
