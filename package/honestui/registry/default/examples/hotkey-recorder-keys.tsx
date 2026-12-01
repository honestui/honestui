"use client"

import { HotkeyKeys } from "@/registry/default/product/hotkey-recorder/hotkey-recorder"

const shortcuts = [
  { label: "Open search", hotkey: "Mod+K" },
  { label: "Command menu", hotkey: "Mod+Shift+P" },
  { label: "Move line up", hotkey: "Alt+ArrowUp" },
  { label: "Refresh", hotkey: "F5" },
]

export default function HotkeyRecorderKeys() {
  return (
    <table className="w-full max-w-lg border-collapse text-left [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]">
      <thead className="text-[var(--hui-color-foreground-base-secondary)]">
        <tr className="[&>th]:py-[var(--hui-space-3)] [&>th]:[font-weight:var(--hui-font-weight-medium)]">
          <th scope="col">Action</th>
          <th scope="col">Mac</th>
          <th scope="col">Windows and Linux</th>
        </tr>
      </thead>
      <tbody>
        {shortcuts.map((shortcut) => (
          <tr
            key={shortcut.hotkey}
            className="border-t-[0.5px] border-[var(--hui-color-border-base-primary)] [&>td]:py-[var(--hui-space-3)]"
          >
            <th
              scope="row"
              className="py-[var(--hui-space-3)] text-[var(--hui-color-foreground-base-primary)] [font-weight:var(--hui-font-weight-regular)]"
            >
              {shortcut.label}
            </th>
            <td>
              <HotkeyKeys hotkey={shortcut.hotkey} platform="mac" />
            </td>
            <td>
              <HotkeyKeys hotkey={shortcut.hotkey} platform="other" />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
