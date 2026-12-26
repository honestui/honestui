import { Check as CheckIcon } from "honestui/icons";

import { Badge } from "@/registry/default/ui/badge";

export default function BadgeDemo() {
  return (
    <div className="flex max-w-64 flex-wrap items-center justify-center gap-2">
      <Badge variant="success">
        <CheckIcon aria-hidden="true" />
        Live
      </Badge>
      <Badge variant="info" dot>In review</Badge>
      <Badge variant="secondary">Draft</Badge>
      <Badge variant="error" dot>Failed</Badge>
      <Badge variant="warning" appearance="outline">Needs approval</Badge>
      <Badge variant="outline">v2.4.0</Badge>
    </div>
  );
}
