"use client"

import {
  ActionButton,
  ActionStatus,
  useAsyncAction,
} from "@/registry/default/product/async-action/async-action"
import { toastManager } from "@/registry/default/ui/toast"

function wait(milliseconds: number) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds))
}

/** There is no server behind this preview. Each attempt is rejected, so the toast and Retry appear. */
export default function AsyncActionToast() {
  const publish = useAsyncAction({
    action: async () => {
      await wait(900)
      throw new Error("This preview rejects every attempt.")
    },
    onError: () => toastManager.add({ type: "error", title: "Release notes not published" }),
  })

  return (
    <div className="flex w-full max-w-lg min-w-0 flex-col items-start gap-[var(--hui-space-3)]">
      <ActionButton action={publish} pendingLabel="Publishing…" size="sm">
        Publish release notes
      </ActionButton>
      <ActionStatus
        action={publish}
        labels={{
          pending: "Publishing…",
          error: "The release notes are still a draft.",
        }}
      />
    </div>
  )
}
