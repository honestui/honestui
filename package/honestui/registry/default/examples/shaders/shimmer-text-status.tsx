"use client";

import * as React from "react";
import { ShimmerText } from "honestui/shaders";
import { Button } from "@/registry/default/ui/button";

export default function ShimmerTextStatus() {
  const [working, setWorking] = React.useState(true);

  return (
    <div className="flex w-full max-w-sm items-center justify-between gap-4 rounded-xl border border-border bg-background p-4">
      <p role="status" className="text-sm text-foreground">
        <ShimmerText active={working}>{working ? "Reading three files…" : "Read three files"}</ShimmerText>
      </p>
      <Button size="sm" variant="outline" onClick={() => setWorking(!working)}>
        {working ? "Finish" : "Start again"}
      </Button>
    </div>
  );
}
