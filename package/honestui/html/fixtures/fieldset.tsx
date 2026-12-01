import { Fieldset, FieldsetLegend } from "@/registry/default/ui/fieldset"

import { fixture } from "../fixture"

export default fixture({
  name: "fieldset",
  render: () => (
    <Fieldset>
      <FieldsetLegend>Billing details</FieldsetLegend>
      Invoices are sent to this address.
    </Fieldset>
  ),
})
