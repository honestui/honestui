/** Auto-generated - Do not edit */
import React from 'react';

export interface ArrowLeftBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ArrowLeftBubble = React.forwardRef<SVGSVGElement, ArrowLeftBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <g transform="rotate(180 12 12)">
        <path d="M6 9H12Q10 1 16 5L21 10Q23 12 21 14L16 19Q10 23 12 15H6C1 15 1 9 6 9Z" />
      </g>
    </svg>
  )
);
ArrowLeftBubble.displayName = "ArrowLeftBubble";
export const ArrowLeftBubbleMetadata = {
  id: "arrow-left_bubble",
  baseId: "arrow-left",
  variant: "bubble",
  name: "Arrow Left",
  category: "arrows",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ArrowLeftBubble;
