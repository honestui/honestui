import Link from "next/link"

import { AspectRatio } from "@/registry/default/ui/aspect-ratio"
import { Badge } from "@/registry/default/ui/badge"
import { Button } from "@/registry/default/ui/button"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/registry/default/ui/card"

export default function CardImageFeature() {
  return (
    <Card className="w-full max-w-xs gap-5 overflow-hidden pt-0">
      <AspectRatio ratio={16 / 9} className="bg-muted">
        <img
          src="https://picsum.photos/id/20/800/450?grayscale"
          alt="Desk with an open magazine and a laptop"
        />
      </AspectRatio>
      <CardHeader>
        <Badge variant="secondary" className="w-fit">
          Guide
        </Badge>
        <CardTitle>Set up your workspace</CardTitle>
        <CardDescription>
          Invite your team, choose a plan, and create the first project.
        </CardDescription>
      </CardHeader>
      <CardFooter>
        <Button
          variant="outline"
          className="w-full"
          render={<Link href="/docs/get-started" />}
        >
          Read the guide
        </Button>
      </CardFooter>
    </Card>
  )
}
