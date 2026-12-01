import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/registry/default/ui/accordion"
import { Button } from "@/registry/default/ui/button"
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardPanel,
  CardTitle,
} from "@/registry/default/ui/card"

const questions = [
  {
    value: "payment",
    question: "Which payment methods do you accept?",
    answer: "All major credit cards. Annual plans can also pay by invoice.",
  },
  {
    value: "tax",
    question: "Are prices shown with tax?",
    answer: "No. Tax is added at checkout based on your billing address.",
  },
  {
    value: "nonprofit",
    question: "Do you offer a nonprofit discount?",
    answer: "Yes. Registered nonprofits get 40% off any annual plan.",
  },
]

export default function AccordionInCard() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Billing questions</CardTitle>
        <CardDescription>
          Answers to what people ask before they upgrade.
        </CardDescription>
        <CardAction>
          <Button variant="outline" size="sm">
            Contact us
          </Button>
        </CardAction>
      </CardHeader>
      <CardPanel>
        <Accordion defaultValue={["payment"]}>
          {questions.map((item) => (
            <AccordionItem key={item.value} value={item.value}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionPanel>{item.answer}</AccordionPanel>
            </AccordionItem>
          ))}
        </Accordion>
      </CardPanel>
    </Card>
  )
}
