/** Auto-generated - Do not edit */
import React from 'react';

export interface FunnelBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const FunnelBubble = React.forwardRef<SVGSVGElement, FunnelBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 3Q12 2 20 3C26 4 17 11 16 13S17 23 12 21Q9 20 9 17Q9 13 6 11C3 8 0 4 4 3ZM7 6H10" />
    </svg>
  )
);
FunnelBubble.displayName = "FunnelBubble";
export const FunnelBubbleMetadata = {
  id: "funnel_bubble",
  baseId: "funnel",
  variant: "bubble",
  name: "Funnel",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default FunnelBubble;
