/** Auto-generated - Do not edit */
import React from 'react';

export interface PlusBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const PlusBubble = React.forwardRef<SVGSVGElement, PlusBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9 9V6C9 1 15 1 15 6V9H18C23 9 23 15 18 15H15V18C15 23 9 23 9 18V15H6C1 15 1 9 6 9Z" />
    </svg>
  )
);
PlusBubble.displayName = "PlusBubble";
export const PlusBubbleMetadata = {
  id: "plus_bubble",
  baseId: "plus",
  variant: "bubble",
  name: "Plus",
  category: "math",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default PlusBubble;
