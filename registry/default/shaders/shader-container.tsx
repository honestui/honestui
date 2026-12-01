// Default position and size for a shader's container. The rules sit in a
// cascade layer, so any class the caller passes (`h-80`, `absolute`, `sm:h-96`)
// wins over them. They ship with the component because the package has no
// stylesheet and the host app may not generate these utilities itself.
const CSS = `@layer base{.hui-shader{position:relative}.hui-shader-fill{width:100%;height:100%}}`;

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
