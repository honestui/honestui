import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/registry/default/ui/accordion"

export default function AccordionMultipleDemo() {
  return (
    <Accordion
      className="w-full max-w-lg"
      type="multiple"
      defaultValue={["seats", "storage"]}
    >
      <AccordionItem value="seats">
        <AccordionTrigger>Seats</AccordionTrigger>
        <AccordionPanel>18 of 25 seats are in use.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="storage">
        <AccordionTrigger>Storage</AccordionTrigger>
        <AccordionPanel>8.4 GB of 20 GB is in use.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="exports">
        <AccordionTrigger>Exports</AccordionTrigger>
        <AccordionPanel>
          12 of 50 exports have run this month. The count resets on the 1st.
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  )
}
