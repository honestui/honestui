/** Auto-generated - Do not edit */
import React from 'react';

export interface MenuSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const MenuSharp = React.forwardRef<SVGSVGElement, MenuSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M3 5H21M3 12H21M3 19H21" />
    </svg>
  )
);
MenuSharp.displayName = "MenuSharp";
export const MenuSharpMetadata = {
  id: "menu_sharp",
  baseId: "menu",
  variant: "sharp",
  name: "Menu",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default MenuSharp;
