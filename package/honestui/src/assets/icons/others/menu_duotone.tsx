/** Auto-generated - Do not edit */
import React from 'react';

export interface MenuDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const MenuDuotone = React.forwardRef<SVGSVGElement, MenuDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 9H20V15H4Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M3 5H21M3 19H21" />
    </svg>
  )
);
MenuDuotone.displayName = "MenuDuotone";
export const MenuDuotoneMetadata = {
  id: "menu_duotone",
  baseId: "menu",
  variant: "duotone",
  name: "Menu",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default MenuDuotone;
