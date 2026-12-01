"use client";

import * as React from "react";

import { Button } from "@/registry/default/ui/button";
import { toastManager } from "@/registry/default/ui/toast";

const TOASTS = [
  { title: "Comment added", description: "Nora replied to your comment." },
  {
    title: "Export ready",
    description:
      "Your invoices for January through March are ready. The download link works for 24 hours.",
  },
  {
    title: "Seat limit reached",
    description:
      "Your plan includes 5 seats and all of them are in use. Remove a member or change your plan before you invite someone new.",
  },
];

export default function ToastHeights() {
  const [count, setCount] = React.useState(0);

  function createToast() {
    toastManager.add(TOASTS[count % TOASTS.length]);
    setCount(count + 1);
  }

  return (
    <Button variant="secondary" onClick={createToast}>
      Add a toast
    </Button>
  );
}
