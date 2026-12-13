/** Auto-generated - Do not edit */
import React from 'react';

export interface MinusBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const MinusBubble = React.forwardRef<SVGSVGElement, MinusBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M6 8Q12 7 18 8C23 8 23 16 18 16Q12 17 6 16C1 16 1 8 6 8ZM6 11H9" />
    </svg>
  )
);
MinusBubble.displayName = "MinusBubble";
export const MinusBubbleMetadata = {
  id: "minus_bubble",
  baseId: "minus",
  variant: "bubble",
  name: "Minus",
  category: "math",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default MinusBubble;
