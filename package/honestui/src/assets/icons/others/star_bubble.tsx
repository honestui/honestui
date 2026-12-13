/** Auto-generated - Do not edit */
import React from 'react';

export interface StarBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const StarBubble = React.forwardRef<SVGSVGElement, StarBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9 6Q12 -2 15 6Q15 8 19 8Q25 9 20 14Q17 15 19 19Q20 24 14 21Q12 19 10 21Q4 24 5 18Q6 15 4 14Q-1 9 5 8Q8 8 9 6ZM6 11L8 10.5" />
    </svg>
  )
);
StarBubble.displayName = "StarBubble";
export const StarBubbleMetadata = {
  id: "star_bubble",
  baseId: "star",
  variant: "bubble",
  name: "Star",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default StarBubble;
