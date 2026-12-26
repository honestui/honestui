// A custom property inherited from :root already contains the computed
// radius. Resolve the component radii again inside the preview and portals.
export function radiusScale(
  steps: readonly [number, number, number, number, number, number],
  scale = 1,
) {
  const radii = steps.map((size) => size * scale);
  const [, control, panel, , card] = radii;
  const px = (value: number) => `${Math.round(Math.max(0, value) * 10) / 10}px`;
  const popup = control === 0 ? 0 : control + 3;
  return {
    ...Object.fromEntries(radii.map((size, index) => [`--hui-radius-${index + 1}`, px(size)])),
    "--hui-radius-control-sm": px(control - 3),
    "--hui-radius-control": px(control - 1),
    "--hui-radius-control-lg": px(panel - 1),
    "--hui-radius-popup": px(popup),
    "--hui-radius-popup-item": px(popup - 5),
    "--hui-radius-item": control ? "max(0px, var(--hui-radius-2) - var(--hui-space-2))" : "0px",
    "--hui-radius-code-block-inner": px(control),
    "--hui-radius-code-block": control ? px(control + 4) : "0px",
    "--hui-radius-card": px(card),
    "--hui-radius-dialog": px(card),
    "--hui-radius-frame-panel": px(panel),
    "--hui-radius-frame": panel ? "calc(var(--hui-radius-frame-panel) + var(--hui-frame-padding))" : "0px",
  };
}
