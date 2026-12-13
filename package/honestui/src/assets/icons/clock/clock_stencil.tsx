/** Auto-generated - Do not edit */
import React from 'react';

export interface ClockStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ClockStencil = React.forwardRef<SVGSVGElement, ClockStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M11 2A10 10 0 0 0 11 22V19A7 7 0 0 1 11 5ZM13 2A10 10 0 0 1 13 22V19A7 7 0 0 0 13 5ZM11 7H13V11L17 14L15 16L11 13Z" />
    </svg>
  )
);
ClockStencil.displayName = "ClockStencil";
export const ClockStencilMetadata = {
  id: "clock_stencil",
  baseId: "clock",
  variant: "stencil",
  name: "Clock",
  category: "clock",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ClockStencil;
