export type Edit = {
  label: string
  /** Exact text in the source file, and what it becomes. */
  changes: readonly (readonly [from: string, to: string])[]
  /** The same change for the live preview beside the file. */
  preview: string
}

/** Small, real edits to copied files. Each one is checked against the source. */
export const EDITS: Record<string, readonly Edit[]> = {
  button: [
    {
      label: "Round the corners",
      changes: [["rounded-[var(--hui-radius-control-lg,var(--hui-radius-3))]", "rounded-full"]],
      preview: "[&_[data-slot=button]]:rounded-full",
    },
    {
      label: "Make it taller",
      changes: [["min-h-[var(--hui-control-height-lg,44px)]", "min-h-14"]],
      preview: "[&_[data-slot=button]]:min-h-14",
    },
    {
      label: "Use a bolder label",
      changes: [["[font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))]", "font-bold"]],
      preview: "[&_[data-slot=button]]:font-bold",
    },
  ],
  dialog: [
    {
      label: "Make it wider",
      changes: [["w-[440px]", "w-[560px]"]],
      preview: "w-[560px]",
    },
    {
      label: "Use larger corners",
      changes: [["rounded-[var(--hui-radius-dialog,var(--hui-radius-2))]", "rounded-3xl"]],
      preview: "rounded-3xl",
    },
  ],
  slider: [
    {
      label: "Thicken the track",
      changes: [["data-[orientation=horizontal]:h-1.5", "data-[orientation=horizontal]:h-4"]],
      preview: "[&_[data-slot=slider-track]]:h-4!",
    },
    {
      label: "Square the thumb",
      changes: [["relative block rounded-[var(--hui-radius-full)]", "relative block rounded-[3px]"]],
      preview: "[&_[data-slot=slider-thumb-visual]]:rounded-[3px]!",
    },
  ],
  switch: [
    {
      label: "Make it bigger",
      changes: [
        ["h-[20px] w-[34px]", "h-[28px] w-[48px]"],
        ["[--switch-thumb:16px]", "[--switch-thumb:24px]"],
        ["[--switch-rail:30px]", "[--switch-rail:44px]"],
      ],
      preview:
        "[&_[data-slot=switch]]:h-[28px] [&_[data-slot=switch]]:w-[48px] [&_[data-slot=switch]]:[--switch-thumb:24px] [&_[data-slot=switch]]:[--switch-rail:44px]",
    },
    {
      label: "Square it off",
      changes: [
        ["rounded-[var(--hui-radius-full)] p-[2px]", "rounded-md p-[2px]"],
        ["rounded-[var(--hui-radius-full)] bg-white", "rounded-[5px] bg-white"],
      ],
      preview: "[&_[data-slot=switch]]:rounded-md [&_[data-slot=switch-thumb]]:rounded-[5px]",
    },
  ],
  table: [
    {
      label: "Add room to rows",
      changes: [["py-[var(--hui-density-cell-padding-block,var(--hui-space-4))]", "py-5"]],
      preview: "[&_[data-slot=table-cell]]:py-5",
    },
    {
      label: "Use larger text",
      changes: [["[font-size:var(--hui-font-size-regular)]", "text-base"]],
      preview: "[&_[data-slot=table-cell]]:text-base",
    },
  ],
}
