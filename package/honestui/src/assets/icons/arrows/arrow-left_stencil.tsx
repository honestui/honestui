/** Auto-generated - Do not edit */
import React from 'react';

export interface ArrowLeftStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ArrowLeftStencil = React.forwardRef<SVGSVGElement, ArrowLeftStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <g transform="rotate(180 12 12)">
        <path d="M2 9H11V15H2ZM13 3L23 12L13 21Z" />
      </g>
    </svg>
  )
);
ArrowLeftStencil.displayName = "ArrowLeftStencil";
export const ArrowLeftStencilMetadata = {
  id: "arrow-left_stencil",
  baseId: "arrow-left",
  variant: "stencil",
  name: "Arrow Left",
  category: "arrows",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ArrowLeftStencil;
