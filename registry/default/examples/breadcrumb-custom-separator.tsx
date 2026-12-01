import Link from "next/link"
import { ArrowRight as ArrowRightIcon } from "honestui/icons"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/registry/default/ui/breadcrumb"

const separators = [
  { name: "Slash", content: "/" },
  { name: "Dot", content: "·" },
  { name: "Arrow", content: <ArrowRightIcon /> },
]

export default function BreadcrumbCustomSeparator() {
  return (
    <div className="grid gap-5">
      {separators.map((separator) => (
        <Breadcrumb
          key={separator.name}
          aria-label={`Breadcrumb, ${separator.name}`}
        >
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/docs" />}>
                Docs
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>{separator.content}</BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/docs/get-started" />}>
                Guides
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>{separator.content}</BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbPage>Installation</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      ))}
    </div>
  )
}
