import Link from "next/link"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/registry/default/ui/breadcrumb"
import { Button } from "@/registry/default/ui/button"

export default function BreadcrumbPageHeader() {
  return (
    <header className="grid w-full max-w-lg gap-3">
      <Breadcrumb aria-label="Installation guide breadcrumb" size="small">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/docs" />}>Docs</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/docs/get-started" />}>
              Guides
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Installation</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid gap-1">
          <h3 className="text-xl font-medium">Install the components</h3>
          <p className="text-sm text-muted-foreground">
            Last reviewed on May 12
          </p>
        </div>
        <Button variant="outline" size="sm">
          Edit page
        </Button>
      </div>
    </header>
  )
}
