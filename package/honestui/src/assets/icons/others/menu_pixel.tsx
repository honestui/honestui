/** Auto-generated - Do not edit */
import React from 'react';

export interface MenuPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const MenuPixel = React.forwardRef<SVGSVGElement, MenuPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M3 3H21V6H3ZM3 10.5H21V13.5H3ZM3 18H21V21H3Z" />
    </svg>
  )
);
MenuPixel.displayName = "MenuPixel";
export const MenuPixelMetadata = {
  id: "menu_pixel",
  baseId: "menu",
  variant: "pixel",
  name: "Menu",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default MenuPixel;
