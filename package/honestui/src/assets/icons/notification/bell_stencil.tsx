/** Auto-generated - Do not edit */
import React from 'react';

export interface BellStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const BellStencil = React.forwardRef<SVGSVGElement, BellStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M11 2Q5 3 5 10Q5 14 2 17H11ZM13 2Q19 3 19 10Q19 14 22 17H13ZM9 19A3 3 0 0 0 15 19Z" />
    </svg>
  )
);
BellStencil.displayName = "BellStencil";
export const BellStencilMetadata = {
  id: "bell_stencil",
  baseId: "bell",
  variant: "stencil",
  name: "Bell",
  category: "notification",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default BellStencil;
