/** Auto-generated - Do not edit */
import React from 'react';

export interface ClockBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ClockBroken = React.forwardRef<SVGSVGElement, ClockBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 2A10 10 0 1 1 3 8M12 7V12L16 15" />
    </svg>
  )
);
ClockBroken.displayName = "ClockBroken";
export const ClockBrokenMetadata = {
  id: "clock_broken",
  baseId: "clock",
  variant: "broken",
  name: "Clock",
  category: "clock",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ClockBroken;
