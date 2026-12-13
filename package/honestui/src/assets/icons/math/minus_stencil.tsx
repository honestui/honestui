/** Auto-generated - Do not edit */
import React from 'react';

export interface MinusStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const MinusStencil = React.forwardRef<SVGSVGElement, MinusStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M2 9H11V15H2ZM13 9H22V15H13Z" />
    </svg>
  )
);
MinusStencil.displayName = "MinusStencil";
export const MinusStencilMetadata = {
  id: "minus_stencil",
  baseId: "minus",
  variant: "stencil",
  name: "Minus",
  category: "math",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default MinusStencil;
