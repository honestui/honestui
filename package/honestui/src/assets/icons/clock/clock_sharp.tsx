/** Auto-generated - Do not edit */
import React from 'react';

export interface ClockSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ClockSharp = React.forwardRef<SVGSVGElement, ClockSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M8 2H16L22 8V16L16 22H8L2 16V8ZM12 6V12L16 15" />
    </svg>
  )
);
ClockSharp.displayName = "ClockSharp";
export const ClockSharpMetadata = {
  id: "clock_sharp",
  baseId: "clock",
  variant: "sharp",
  name: "Clock",
  category: "clock",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ClockSharp;
