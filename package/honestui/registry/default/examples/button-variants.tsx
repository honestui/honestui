import { Button } from "@/registry/default/ui/button"

const variants = [
  { variant: "default", label: "Publish", use: "The main action" },
  { variant: "accent", label: "Upgrade", use: "One action to highlight in color" },
  { variant: "secondary", label: "Save draft", use: "A supporting action" },
  { variant: "outline", label: "Preview", use: "Everyday and toolbar actions" },
  { variant: "ghost", label: "Cancel", use: "A quiet action" },
  { variant: "link", label: "Learn more", use: "An action inside text" },
  { variant: "destructive", label: "Delete", use: "Confirm a deletion" },
  {
    variant: "destructive-outline",
    label: "Remove",
    use: "Start a deletion",
  },
] as const

export default function ButtonVariants() {
  return (
    <ul className="grid w-full max-w-2xl grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-x-8 gap-y-4">
      {variants.map(({ variant, label, use }) => (
        <li key={variant} className="flex min-w-0 items-center gap-3">
          <span className="flex w-28 shrink-0 justify-center">
            <Button variant={variant}>{label}</Button>
          </span>
          <span className="min-w-0 text-sm [overflow-wrap:anywhere]">
            <span className="block font-medium">{variant}</span>
            <span className="text-muted-foreground">{use}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
