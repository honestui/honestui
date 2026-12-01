import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/registry/default/ui/collapsible"

import { fixture } from "../fixture"

export default fixture({
  name: "collapsible",
  element: "hui-collapsible",
  render: () => (
    <Collapsible defaultOpen>
      <CollapsibleTrigger>Show advanced settings</CollapsibleTrigger>
      <CollapsiblePanel>Requests time out after 30 seconds.</CollapsiblePanel>
    </Collapsible>
  ),
})
