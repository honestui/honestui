/** Auto-generated - Do not edit */
import React from 'react';

export interface ArrowUpBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ArrowUpBubble = React.forwardRef<SVGSVGElement, ArrowUpBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <g transform="rotate(270 12 12)">
        <path d="M6 9H12Q10 1 16 5L21 10Q23 12 21 14L16 19Q10 23 12 15H6C1 15 1 9 6 9Z" />
      </g>
    </svg>
  )
);
ArrowUpBubble.displayName = "ArrowUpBubble";
export const ArrowUpBubbleMetadata = {
  id: "arrow-up_bubble",
  baseId: "arrow-up",
  variant: "bubble",
  name: "Arrow Up",
  category: "arrows",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ArrowUpBubble;
