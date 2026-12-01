import { Check } from "honestui/icons";

import { Button } from "@/registry/default/ui/button";

export default function ButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button>
        <Check aria-hidden="true" />
        Publish
      </Button>
      <Button variant="outline">Save draft</Button>
      <Button variant="ghost">Cancel</Button>
    </div>
  );
}
