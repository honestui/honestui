import Link from "next/link"
import { ChevronDown as ChevronDownIcon } from "honestui/icons"

import {
  Breadcrumb,
  BreadcrumbDropdownTrigger,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/registry/default/ui/breadcrumb"
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuTrigger,
} from "@/registry/default/ui/menu"

const sections = [
  { name: "Components", href: "/docs/component-guide" },
  { name: "Charts", href: "/docs/charts/installation" },
  { name: "Icons", href: "/docs/icons/installation" },
]

export default function BreadcrumbSiblingMenu() {
  return (
    <Breadcrumb aria-label="Component shortcuts breadcrumb">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink render={<Link href="/docs" />}>Docs</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <Menu>
            <MenuTrigger
              render={<BreadcrumbDropdownTrigger className="gap-1" />}
            >
              Components
              <ChevronDownIcon aria-hidden="true" />
            </MenuTrigger>
            <MenuPopup align="start">
              {sections.map((section) => (
                <MenuItem
                  key={section.name}
                  render={<Link href={section.href} />}
                >
                  {section.name}
                </MenuItem>
              ))}
            </MenuPopup>
          </Menu>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}
