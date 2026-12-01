import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/registry/default/ui/accordion"

export default function AccordionDisabled() {
  return (
    <Accordion className="w-full max-w-lg" defaultValue={["history"]}>
      <AccordionItem value="history">
        <AccordionTrigger>Billing history</AccordionTrigger>
        <AccordionPanel>
          Download invoices and receipts from the last 24 months.
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="audit" disabled>
        <AccordionTrigger>Audit log (Business plan only)</AccordionTrigger>
        <AccordionPanel>
          See who changed billing settings and when.
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="email">
        <AccordionTrigger>Billing email</AccordionTrigger>
        <AccordionPanel>
          Receipts go to billing@northwind.example.
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  )
}
