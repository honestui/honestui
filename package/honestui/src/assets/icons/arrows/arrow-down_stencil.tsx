/** Auto-generated - Do not edit */
import React from 'react';

export interface ArrowDownStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ArrowDownStencil = React.forwardRef<SVGSVGElement, ArrowDownStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <g transform="rotate(90 12 12)">
        <path d="M2 9H11V15H2ZM13 3L23 12L13 21Z" />
      </g>
    </svg>
  )
);
ArrowDownStencil.displayName = "ArrowDownStencil";
export const ArrowDownStencilMetadata = {
  id: "arrow-down_stencil",
  baseId: "arrow-down",
  variant: "stencil",
  name: "Arrow Down",
  category: "arrows",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ArrowDownStencil;
