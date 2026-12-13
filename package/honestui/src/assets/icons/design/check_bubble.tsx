/** Auto-generated - Do not edit */
import React from 'react';

export interface CheckBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const CheckBubble = React.forwardRef<SVGSVGElement, CheckBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 14C0 11 4 8 7 11L9 13L17 5C20 2 24 6 21 9L12 19Q9 22 6 18Z" />
    </svg>
  )
);
CheckBubble.displayName = "CheckBubble";
export const CheckBubbleMetadata = {
  id: "check_bubble",
  baseId: "check",
  variant: "bubble",
  name: "Check",
  category: "design",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default CheckBubble;
