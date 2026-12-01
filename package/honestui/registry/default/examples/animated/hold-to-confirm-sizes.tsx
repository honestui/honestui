"use client";

import { HoldToConfirm } from "@/registry/default/animated/hold-to-confirm";

export default function HoldToConfirmSizes() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <HoldToConfirm size="sm" variant="destructive" confirmedLabel="Signed out">
        Sign out everywhere
      </HoldToConfirm>
      <HoldToConfirm size="md" variant="destructive" confirmedLabel="Revoked">
        Revoke key
      </HoldToConfirm>
      <HoldToConfirm size="lg" variant="destructive" confirmedLabel="Cancelled">
        Cancel plan
      </HoldToConfirm>
      <HoldToConfirm disabled>Transfer ownership</HoldToConfirm>
    </div>
  );
}
