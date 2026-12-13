/** Auto-generated - Do not edit */
import React from 'react';

export interface MenuBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const MenuBroken = React.forwardRef<SVGSVGElement, MenuBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 5H13M17 5H21M3 12H21M3 19H7M11 19H21" />
    </svg>
  )
);
MenuBroken.displayName = "MenuBroken";
export const MenuBrokenMetadata = {
  id: "menu_broken",
  baseId: "menu",
  variant: "broken",
  name: "Menu",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default MenuBroken;
