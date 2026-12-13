/** Auto-generated - Do not edit */
import React from 'react';

export interface BellBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const BellBubble = React.forwardRef<SVGSVGElement, BellBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M5 10C5 0 19 0 19 10C19 13 23 14 21 17Q19 19 5 18C0 17 5 13 5 10ZM9 19Q12 25 15 19M8 10Q8 7 10 7" />
    </svg>
  )
);
BellBubble.displayName = "BellBubble";
export const BellBubbleMetadata = {
  id: "bell_bubble",
  baseId: "bell",
  variant: "bubble",
  name: "Bell",
  category: "notification",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default BellBubble;
