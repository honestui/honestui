import {
  Bell as BellIcon,
  CreditCard as CreditCardIcon,
  Lock as LockIcon,
} from "honestui/icons"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/default/ui/accordion"
import { Badge } from "@/registry/default/ui/badge"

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
    <Accordion
      variant="separated"
      defaultValue={["billing"]}
      className="w-full max-w-lg"
    >
      {items.map((item) => (
        <AccordionItem key={item.value} value={item.value}>
          <AccordionTrigger>
            <item.icon aria-hidden="true" />
            <span className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
              {item.trigger}
              {item.badge && <Badge variant="secondary">{item.badge}</Badge>}
            </span>
          </AccordionTrigger>
          <AccordionContent className="ps-[calc(var(--accordion-inset)+1.75rem)]">
            {item.content}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
