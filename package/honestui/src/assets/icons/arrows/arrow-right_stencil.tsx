/** Auto-generated - Do not edit */
import React from 'react';

export interface ArrowRightStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ArrowRightStencil = React.forwardRef<SVGSVGElement, ArrowRightStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M2 9H11V15H2ZM13 3L23 12L13 21Z" />
    </svg>
  )
);
ArrowRightStencil.displayName = "ArrowRightStencil";
export const ArrowRightStencilMetadata = {
  id: "arrow-right_stencil",
  baseId: "arrow-right",
  variant: "stencil",
  name: "Arrow Right",
  category: "arrows",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ArrowRightStencil;
