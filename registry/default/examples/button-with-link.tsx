import Link from "next/link"
import { ArrowRight as ArrowRightIcon } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"

export default function ButtonWithLink() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button render={<Link href="/docs/get-started" />}>
        Get started
        <ArrowRightIcon aria-hidden="true" className="rtl:rotate-180" />
      </Button>
      <Button variant="outline" render={<Link href="/docs/component-guide#all-components" />}>
        Browse components
      </Button>
    </div>
  )
}
