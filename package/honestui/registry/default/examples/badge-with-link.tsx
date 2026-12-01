import Link from "next/link"
import { ArrowUpRight as ArrowUpRightIcon } from "honestui/icons"

import { Badge } from "@/registry/default/ui/badge"

export default function BadgeWithLink() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Badge variant="outline" render={<Link href="/docs/changelog" />}>
        v2.4.0
        <ArrowUpRightIcon aria-hidden="true" />
      </Badge>
      <Badge variant="secondary" render={<Link href="/docs/components/card" />}>
        3 related components
      </Badge>
    </div>
  )
}
