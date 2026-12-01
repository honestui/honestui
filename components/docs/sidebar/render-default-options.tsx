"use client";

import type { SidebarOption } from "@/globals/constants/docs-sidebar";
import { usePathname } from "next/navigation";
import { NavGroup, NavLink } from "./nav-parts";

export function RenderDefaultOptions({ options, label }: { options: SidebarOption[]; label: string }) {
  const pathname = usePathname();

  if (options.length === 0) return null;

  return (
    <NavGroup label={label}>
      {options.map((item) => (
        <NavLink key={item.name} active={pathname === item.url} href={item.url}>
          {item.name}
        </NavLink>
      ))}
    </NavGroup>
  );
}
