import {
  Breadcrumb,
  BreadcrumbDropdownItem,
  BreadcrumbDropdownTrigger,
  BreadcrumbEllipsis,
  BreadcrumbIcon,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/registry/default/ui/breadcrumb"

import { fixture } from "../fixture"

export default fixture({
  name: "breadcrumb",
  parts: {
    "[data-slot=breadcrumb-ellipsis] > svg": "breadcrumb-ellipsis-icon",
    "[data-slot=breadcrumb-ellipsis] > span": "breadcrumb-ellipsis-label",
  },
  axes: {
    size: ["medium", "small"],
  },
  render: ({ size }) => (
    <Breadcrumb size={size as never}>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/">
            <BreadcrumbIcon>
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <path d="M3 11 12 3l9 8v10H3z" />
              </svg>
            </BreadcrumbIcon>
            Home
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbDropdownTrigger aria-label="Show hidden levels">
            <BreadcrumbEllipsis />
          </BreadcrumbDropdownTrigger>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/docs/components">Components</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
  groups: [
    {
      render: () => <BreadcrumbDropdownItem href="/docs">Documentation</BreadcrumbDropdownItem>,
    },
  ],
})
