/** Auto-generated - Do not edit */
import React from 'react';

export interface ArrowUpStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ArrowUpStencil = React.forwardRef<SVGSVGElement, ArrowUpStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <g transform="rotate(270 12 12)">
        <path d="M2 9H11V15H2ZM13 3L23 12L13 21Z" />
      </g>
    </svg>
  )
);
ArrowUpStencil.displayName = "ArrowUpStencil";
export const ArrowUpStencilMetadata = {
  id: "arrow-up_stencil",
  baseId: "arrow-up",
  variant: "stencil",
  name: "Arrow Up",
  category: "arrows",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ArrowUpStencil;
