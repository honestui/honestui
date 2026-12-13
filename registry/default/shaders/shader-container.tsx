import type { CSSProperties } from "react";

// Default position and size for a shader's container. The rules sit in a
// cascade layer, so any class the caller passes (`h-80`, `absolute`, `sm:h-96`)
// wins over them. They ship with the component because the package has no
// stylesheet and the host app may not generate these utilities itself.
const CSS = `@layer base {
  .hui-shader, .hui-effect { position: relative; min-width: 0 }
  .hui-shader-fill, .hui-effect { width: 100%; height: 100% }
  /* Reserve space only along the block axis. An aspect ratio on the host
     would force a wide grid track whenever a consumer sets a fixed height. */
  .hui-shader-fill { display: flow-root; overflow: hidden }
  /* Keep canvas backing-store resizes out of intrinsic sizing. */
  .hui-shader-fill > canvas { position: absolute; inset: 0; width: 100%; height: 100% }
  .hui-shader-fill::after, .hui-effect::before, .hui-chromatic::before {
    content: ""; float: left; width: 0; padding-top: 56.25%; pointer-events: none
  }
  .hui-shader[data-fallback]::before {
    content: ""; position: absolute; inset: 0; pointer-events: none;
    background: var(--hui-shader-still)
  }
  .hui-shader[data-fallback]:has(>canvas:not([data-context-lost]))::before { display: none }
  .hui-effect { isolation: isolate; overflow: hidden }
  .hui-effect > canvas { pointer-events: none }
  .hui-still {
    position: absolute; inset: 0; overflow: hidden; pointer-events: none;
  }
  :is(.hui-effect, .hui-shader):has(> canvas:not([data-context-lost])) > .hui-still,
  [data-slot="audio-orb"]:has(canvas:not([data-context-lost])) > .hui-still {
    display: none
  }
  .hui-effect > .relative { position: relative; width: 100%; height: 100% }
  .hui-effect > .z-10 { z-index: 10 }
  .hui-effect > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover }
  .hui-effect > img.opacity-0, .hui-image-effect > .opacity-0 { opacity: 0 }
  .hui-image-effect { isolation: isolate; overflow: hidden }
  .hui-image-effect > img, .hui-image-effect > canvas {
    position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover
  }
  .hui-chromatic > canvas { inset: -2.5%; width: 105%; height: 105% }
  .hui-effect > svg.absolute { position: absolute; inset: 0; pointer-events: none }
  .hui-shader[data-slot="liquid-glass"] { overflow: hidden }
  .hui-shader[data-slot="liquid-glass"] > .absolute {
    position: absolute; inset: 0; pointer-events: none
  }
  .hui-shader > [data-slot="liquid-glass-content"] { position: relative }
  .hui-shader > .sr-only {
    position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip-path: inset(50%); white-space: nowrap
  }
  /* Allow the halo to paint outside its box without growing page scrollbars. */
  .hui-halo { position: absolute; inset: 0; pointer-events: none }
  @supports (overflow-clip-margin: 1px) {
    .hui-halo { contain: strict; overflow: clip; overflow-clip-margin: var(--hui-halo-margin) }
  }
}`;

/** A paint-only layer until a live canvas takes over. Also covers context loss. */
export function ShaderStill({ style }: { style: CSSProperties }) {
  return <span aria-hidden="true" className="hui-still" style={style} />;
}

/** Container classes. `fill` also makes the container fill its parent. */
export function shaderClass(className?: string, fill = true) {
  return ["hui-shader", fill ? "hui-shader-fill" : "", className].filter(Boolean).join(" ");
}

/** React hoists this into <head> once, keyed by href. */
export function ShaderContainerStyle() {
  return (
    <style href="hui-shader" precedence="default">
      {CSS}
    </style>
  );
}

/** A still using the supplied palette before WebGL loads or when unavailable. */
export function shaderFallback(background: string): CSSProperties {
  return { "--hui-shader-still": background } as CSSProperties;
}
