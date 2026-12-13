/** Auto-generated - Do not edit */
import React from 'react';

export interface MenuStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const MenuStencil = React.forwardRef<SVGSVGElement, MenuStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M2 3H8V7H2ZM10 3H22V7H10ZM2 10H14V14H2ZM16 10H22V14H16ZM2 17H8V21H2ZM10 17H22V21H10Z" />
    </svg>
  )
);
MenuStencil.displayName = "MenuStencil";
export const MenuStencilMetadata = {
  id: "menu_stencil",
  baseId: "menu",
  variant: "stencil",
  name: "Menu",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default MenuStencil;
