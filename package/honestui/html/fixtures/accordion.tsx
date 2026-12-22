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
  axes: {
    variant: { values: ["default", "contained", "separated"], on: "accordion" },
  },
  render: ({ variant }) => (
    <Accordion variant={variant as never} defaultValue={["shipping"]}>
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
  groups: [
    {
      parts: {
        "[data-slot=accordion-item] > h3": "accordion-header",
        "[data-slot=accordion-trigger] > svg": "accordion-trigger-plus",
        "[data-slot=accordion-trigger] > svg > path:last-child": "accordion-trigger-plus-bar",
        "[data-slot=accordion-panel] > div": "accordion-panel-content",
      },
      render: () => (
        <Accordion defaultValue={["billing"]}>
          <AccordionItem value="billing">
            <AccordionTrigger indicator="plus">When am I billed?</AccordionTrigger>
            <AccordionPanel>On the first day of each month.</AccordionPanel>
          </AccordionItem>
          <AccordionItem value="refunds">
            <AccordionTrigger indicator="plus">Can I get a refund?</AccordionTrigger>
            <AccordionPanel>Within 30 days of a charge.</AccordionPanel>
          </AccordionItem>
        </Accordion>
      ),
    },
  ],
})
