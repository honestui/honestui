/** A serializable program. Its code belongs exclusively in the GenUI VM. */
export interface IntelligentProgram {
  version: 1;
  code: string;
  /** Static search requests, never addresses chosen by the program. */
  queries: string[];
}

export type IntelligentImage = {
  src: string;
  credit?: string;
  width?: number;
  height?: number;
};

export type IntelligentState = Record<string, unknown>;

/** The platform-independent, data-only tree returned by the VM. */
export type IntelligentNode = {
  tag: string;
  key?: string;
  props: Record<string, unknown>;
  children: (string | IntelligentNode)[];
  click?: number;
  change?: number;
};

export type IntelligentView = {
  root: IntelligentNode;
  state: IntelligentState;
};

export const MAX_SOURCE = 32_768;
export const MAX_CODE = MAX_SOURCE * 3;
export const MAX_NODES = 600;
export const MAX_DEPTH = 32;
export const MAX_IMAGES = 6;
export const actionName = /^[A-Za-z][A-Za-z0-9_.-]{0,63}$/;

export const primitives = new Set([
  "fragment", "box", "row", "grid", "card", "divider", "spacer",
  "text", "heading", "caption", "label", "strong", "em", "code", "ins", "del", "badge",
  "metric", "progress", "plot", "image",
  "table", "thead", "tbody", "tfoot", "tr", "th", "td",
  "button", "slider", "stepper", "checkbox", "switch", "input", "select", "segments", "playback",
  "svg", "defs", "g", "path", "line", "circle", "ellipse", "rect", "polyline", "polygon",
  "linearGradient", "radialGradient", "stop",
]);
