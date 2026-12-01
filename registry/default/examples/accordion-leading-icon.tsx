import { ChevronRight as ChevronRightIcon } from "honestui/icons"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/default/ui/accordion"

const items = [
  {
    value: "trial",
    trigger: "Is there a free trial?",
    content: "Yes. Every plan starts with 14 free days and no card is needed.",
  },
  {
    value: "trial-end",
    trigger: "What happens when the trial ends?",
    content:
      "Your workspace moves to the Free plan. Nothing is deleted and nobody is charged.",
  },
  {
    value: "extend",
    trigger: "Can I extend my trial?",
    content: "Yes, once. Ask support before the last day for 14 more days.",
  },
]

export default function AccordionLeadingIcon() {
  return (
    <div className="w-full max-w-lg">
      <Accordion defaultValue={["trial"]}>
        {items.map((item) => (
          <AccordionItem key={item.value} value={item.value}>
            <AccordionTrigger className="flex-row-reverse items-center justify-end gap-3 py-3 data-[panel-open]:[&>svg:first-of-type]:rotate-90 [&>svg:last-child]:hidden">
              <span className="font-medium text-foreground/90">
                {item.trigger}
              </span>
              <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground motion-safe:transition-transform motion-safe:duration-200" />
            </AccordionTrigger>
            <AccordionContent className="ps-7 leading-relaxed text-muted-foreground">
              {item.content}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}
