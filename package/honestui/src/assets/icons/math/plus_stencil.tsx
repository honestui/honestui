/** Auto-generated - Do not edit */
import React from 'react';

export interface PlusStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const PlusStencil = React.forwardRef<SVGSVGElement, PlusStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M9 2H15V8H9ZM2 10H22V14H2ZM9 16H15V22H9Z" />
    </svg>
  )
);
PlusStencil.displayName = "PlusStencil";
export const PlusStencilMetadata = {
  id: "plus_stencil",
  baseId: "plus",
  variant: "stencil",
  name: "Plus",
  category: "math",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default PlusStencil;
