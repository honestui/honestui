"use client";

import * as React from "react";
import { Pixelate } from "honestui/shaders";
import { Button } from "@/registry/default/ui/button";

export default function PixelatePreview() {
  const [shown, setShown] = React.useState(false);

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <div className="h-64 w-full overflow-hidden rounded-xl">
        <Pixelate
          alt={shown ? "Blue and orange apartment buildings against a clear sky." : "Hidden preview."}
          className="size-full"
          pixelSize={shown ? 1 : 32}
          src="https://images.unsplash.com/photo-1553933420-77617bac448e?auto=format&fit=crop&w=1600&q=85"
        />
      </div>
      <Button variant="outline" onClick={() => setShown(!shown)}>
        {shown ? "Hide the photo" : "Show the photo"}
      </Button>
    </div>
  );
}
