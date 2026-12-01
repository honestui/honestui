import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/registry/default/ui/accordion"

export default function AccordionSingleDemo() {
  return (
    <Accordion className="w-full max-w-lg" type="single" defaultValue="monthly">
      <AccordionItem value="monthly">
        <AccordionTrigger>Monthly billing</AccordionTrigger>
        <AccordionPanel>
          You pay on the same day each month and can cancel at any time.
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="annual">
        <AccordionTrigger>Annual billing</AccordionTrigger>
        <AccordionPanel>
          You pay once a year and save two months compared with paying monthly.
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="invoice">
        <AccordionTrigger>Billing by invoice</AccordionTrigger>
        <AccordionPanel>
          Teams of 25 or more can pay by bank transfer within 30 days.
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  )
}
