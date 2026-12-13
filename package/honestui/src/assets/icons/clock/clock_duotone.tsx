/** Auto-generated - Do not edit */
import React from 'react';

export interface ClockDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ClockDuotone = React.forwardRef<SVGSVGElement, ClockDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 2A10 10 0 0 1 21 16L12 12Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12ZM12 6V12L17 14" />
    </svg>
  )
);
ClockDuotone.displayName = "ClockDuotone";
export const ClockDuotoneMetadata = {
  id: "clock_duotone",
  baseId: "clock",
  variant: "duotone",
  name: "Clock",
  category: "clock",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ClockDuotone;
