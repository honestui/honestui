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
      changes: [["rounded-[var(--hui-radius-3)]", "rounded-full"]],
      preview: "[&_[data-slot=button]]:rounded-full",
    },
    {
      label: "Make it taller",
      changes: [["min-h-[var(--hui-control-height-lg,44px)]", "min-h-14"]],
      preview: "[&_[data-slot=button]]:min-h-14",
    },
    {
      label: "Use a bolder label",
      changes: [["[font-weight:var(--hui-font-weight-semibold)]", "font-bold"]],
      preview: "[&_[data-slot=button]]:font-bold",
    },
  ],
  dialog: [
    {
      label: "Make it wider",
      changes: [["w-[400px]", "w-[560px]"]],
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
        ["h-[20px] w-[34px]", "h-7 w-12"],
        ["block size-[16px]", "block size-[24px]"],
        ["data-checked:translate-x-[14px]", "data-checked:translate-x-5"],
        ["rtl:data-checked:-translate-x-[14px]", "rtl:data-checked:-translate-x-5"],
        ["group-active/switch:w-[18px]", "group-active/switch:w-[26px]"],
        ["group-active/switch:translate-x-[12px]", "group-active/switch:translate-x-[18px]"],
        ["group-active/switch:-translate-x-[12px]", "group-active/switch:-translate-x-[18px]"],
      ],
      preview:
        "[&_[data-slot=switch]]:h-7 [&_[data-slot=switch]]:w-12 [&_[data-slot=switch-thumb]]:size-[24px] [&_[data-slot=switch-thumb][data-checked]]:translate-x-5 rtl:[&_[data-slot=switch-thumb][data-checked]]:-translate-x-5 [&_[data-slot=switch]:active_[data-slot=switch-thumb]]:w-[26px]! [&_[data-slot=switch]:active_[data-slot=switch-thumb][data-checked]]:translate-x-[18px]! rtl:[&_[data-slot=switch]:active_[data-slot=switch-thumb][data-checked]]:-translate-x-[18px]!",
    },
    {
      label: "Square it off",
      changes: [
        ["rounded-[var(--hui-radius-full)] bg-[var(--hui-neutral-7)]", "rounded-md bg-[var(--hui-neutral-7)]"],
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
