/** Auto-generated - Do not edit */
import React from 'react';

export interface HouseBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const HouseBubble = React.forwardRef<SVGSVGElement, HouseBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 14C-1 10 6 6 10 3Q12 2 14 3C18 6 25 10 21 14Q21 22 16 21Q14 21 14 18C14 14 10 14 10 18Q10 21 8 21Q3 22 3 14ZM7 10L10 7" />
    </svg>
  )
);
HouseBubble.displayName = "HouseBubble";
export const HouseBubbleMetadata = {
  id: "house_bubble",
  baseId: "house",
  variant: "bubble",
  name: "House",
  category: "building",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default HouseBubble;
