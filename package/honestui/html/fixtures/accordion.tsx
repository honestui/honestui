import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@/registry/default/ui/accordion"

import { fixture } from "../fixture"

export default fixture({
  name: "accordion",
  element: "hui-accordion",
  parts: {
    "[data-slot=accordion-item] > h3": "accordion-header",
    "[data-slot=accordion-trigger] > svg": "accordion-trigger-icon",
    "[data-slot=accordion-panel] > div": "accordion-panel-content",
  },
  render: () => (
    <Accordion defaultValue={["shipping"]}>
      <AccordionItem value="shipping">
        <AccordionTrigger>How long does shipping take?</AccordionTrigger>
        <AccordionPanel>Orders arrive in three to five business days.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="returns">
        <AccordionTrigger>Can I return an item?</AccordionTrigger>
        <AccordionPanel>Returns are free within 30 days.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="gift" disabled>
        <AccordionTrigger>Do you offer gift wrapping?</AccordionTrigger>
        <AccordionPanel>Gift wrapping is not available yet.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  ),
})
