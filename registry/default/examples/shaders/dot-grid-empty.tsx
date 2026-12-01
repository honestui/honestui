import { DotGrid } from "honestui/shaders";
import { Button } from "@/registry/default/ui/button";

export default function DotGridEmpty() {
  return (
    <section className="relative w-full overflow-hidden rounded-xl border border-border bg-background">
      <div className="absolute inset-0 text-foreground">
        <DotGrid className="size-full" fade="radial" gap={16} interactive={false} opacity={0.3} />
      </div>
      <div className="relative px-6 py-14">
        <div className="mx-auto flex max-w-sm flex-col items-center rounded-xl border border-border bg-background p-6 text-center">
          <h3 className="text-base font-medium text-foreground">This board is empty</h3>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Add a note, or paste an image from your clipboard.
          </p>
          <Button className="mt-4">Add a note</Button>
        </div>
      </div>
    </section>
  );
}
