import {
  Bell as BellIcon,
  CreditCard as CreditCardIcon,
  Lock as LockIcon,
} from "honestui/icons"

import { Badge } from "@/registry/default/ui/badge"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/default/ui/accordion"

const items = [
  {
    value: "billing",
    icon: CreditCardIcon,
    trigger: "Plan and billing",
    badge: "Renews June 1",
    content:
      "Change your plan, update the card on file, and download past invoices.",
  },
  {
    value: "security",
    icon: LockIcon,
    trigger: "Sign-in and security",
    content:
      "Require two-step verification and review the devices that are signed in.",
  },
  {
    value: "notifications",
    icon: BellIcon,
    trigger: "Notifications",
    content: "Choose which billing emails your team receives.",
  },
]

export default function AccordionWithIcons() {
  return (
    <div className="w-full max-w-lg">
      <Accordion
        defaultValue={["billing"]}
        className="space-y-3 border-0"
      >
        {items.map((item) => (
          <AccordionItem
            key={item.value}
            value={item.value}
            className="rounded-sm border-[0.5px] border-border bg-card px-2 last:border-b-[0.5px]"
          >
            <AccordionTrigger className="items-center px-1 py-3">
              <div className="flex items-center gap-3">
                <div className="flex size-8 items-center justify-center rounded-lg bg-muted">
                  <item.icon
                    aria-hidden="true"
                    className="size-4 text-muted-foreground"
                  />
                </div>
                <span>{item.trigger}</span>
                {item.badge && <Badge variant="secondary">{item.badge}</Badge>}
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-2 pt-0 pb-4 leading-relaxed text-muted-foreground">
              <div className="ps-11">{item.content}</div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}
