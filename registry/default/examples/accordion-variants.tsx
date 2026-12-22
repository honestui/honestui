import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/registry/default/ui/accordion"

const questions = [
  {
    value: "trial",
    question: "Do I need a card for the trial?",
    answer: "No. The trial lasts 14 days and ends on its own unless you choose a plan.",
  },
  {
    value: "seats",
    question: "Can I change the number of seats?",
    answer: "Yes. New seats are billed for the rest of the month. Removed seats are credited.",
  },
  {
    value: "export",
    question: "Can I take my data with me?",
    answer: "Yes. Owners can export everything as CSV or JSON from Settings.",
  },
]

export default function AccordionVariants() {
  return (
    <div className="grid w-full max-w-md gap-8">
      <Accordion variant="contained" defaultValue={["trial"]}>
        {questions.map(({ value, question, answer }) => (
          <AccordionItem key={value} value={value}>
            <AccordionTrigger>{question}</AccordionTrigger>
            <AccordionPanel>{answer}</AccordionPanel>
          </AccordionItem>
        ))}
      </Accordion>
      <Accordion variant="separated" defaultValue={["seats"]}>
        {questions.map(({ value, question, answer }) => (
          <AccordionItem key={value} value={value}>
            <AccordionTrigger indicator="plus">{question}</AccordionTrigger>
            <AccordionPanel>{answer}</AccordionPanel>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}
