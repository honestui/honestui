import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/registry/default/ui/card"

const variants = [
  { variant: "default", use: "Border and shadow, for main content." },
  { variant: "outline", use: "Border only, for secondary content." },
  { variant: "mixed", use: "Border and tint, for supporting groups." },
  { variant: "soft", use: "Tint only, for quiet groups." },
] as const

export default function CardVariants() {
  return (
    <div className="grid w-full max-w-xl grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))] gap-4">
      {variants.map(({ variant, use }) => (
        <Card key={variant} variant={variant}>
          <CardHeader>
            <CardTitle className="capitalize">{variant}</CardTitle>
            <CardDescription>{use}</CardDescription>
          </CardHeader>
        </Card>
      ))}
    </div>
  )
}
