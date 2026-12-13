/** Auto-generated - Do not edit */
import React from 'react';

export interface ClockBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ClockBubble = React.forwardRef<SVGSVGElement, ClockBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M2 12Q2 2 12 2Q22 2 22 12Q22 22 12 22Q2 22 2 12ZM12 7V12L16 14M6 9Q6 7 8 6" />
    </svg>
  )
);
ClockBubble.displayName = "ClockBubble";
export const ClockBubbleMetadata = {
  id: "clock_bubble",
  baseId: "clock",
  variant: "bubble",
  name: "Clock",
  category: "clock",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ClockBubble;
