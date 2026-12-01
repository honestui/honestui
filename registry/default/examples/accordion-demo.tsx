import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/registry/default/ui/accordion"

const questions = [
  {
    value: "change-plan",
    question: "Can I change my plan later?",
    answer:
      "Yes. Upgrades start right away and we charge the difference for the rest of the billing period. Downgrades start on your next renewal date.",
  },
  {
    value: "add-seats",
    question: "How do I add seats for my team?",
    answer:
      "Open Settings, then Billing, and choose Add seats. New seats are available immediately.",
  },
  {
    value: "cancel",
    question: "What happens to my data if I cancel?",
    answer:
      "Your workspace becomes read-only for 30 days so you can export your projects. After that, the data is deleted.",
  },
]

export default function AccordionDemo() {
  return (
    <Accordion className="w-full max-w-lg" defaultValue={["change-plan"]}>
      {questions.map((item) => (
        <AccordionItem value={item.value} key={item.value}>
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionPanel>{item.answer}</AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
