/** Auto-generated - Do not edit */
import React from 'react';

export interface MenuBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const MenuBubble = React.forwardRef<SVGSVGElement, MenuBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M6 2H18C21 2 21 6 18 6H6C3 6 3 2 6 2ZM5 10H19C22 10 22 14 19 14H5C2 14 2 10 5 10ZM6 18H18C21 18 21 22 18 22H6C3 22 3 18 6 18Z" />
    </svg>
  )
);
MenuBubble.displayName = "MenuBubble";
export const MenuBubbleMetadata = {
  id: "menu_bubble",
  baseId: "menu",
  variant: "bubble",
  name: "Menu",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default MenuBubble;
