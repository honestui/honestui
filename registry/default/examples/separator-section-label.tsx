import { Separator } from "@/registry/default/ui/separator"

const sections = [
  { title: "Profile", text: "Your name, photo, and public details." },
  { title: "Security", text: "Password, two-factor, and active sessions." },
  { title: "Billing", text: "Your plan, payment method, and invoices." },
]

export default function SeparatorSectionLabel() {
  return (
    <div className="w-full max-w-sm">
      {sections.map((section, index) => (
        <div key={section.title}>
          {index > 0 && <Separator className="my-4" />}
          <h4 className="text-sm font-semibold">{section.title}</h4>
          <p className="text-sm text-muted-foreground">{section.text}</p>
        </div>
      ))}
    </div>
  )
}
