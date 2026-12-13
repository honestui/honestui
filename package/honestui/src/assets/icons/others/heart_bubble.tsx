/** Auto-generated - Do not edit */
import React from 'react';

export interface HeartBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const HeartBubble = React.forwardRef<SVGSVGElement, HeartBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 5C3 -2 -3 12 8 20Q12 23 16 20C27 12 21 -2 12 5ZM5.5 9Q5.5 7 8 6" />
    </svg>
  )
);
HeartBubble.displayName = "HeartBubble";
export const HeartBubbleMetadata = {
  id: "heart_bubble",
  baseId: "heart",
  variant: "bubble",
  name: "Heart",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default HeartBubble;
