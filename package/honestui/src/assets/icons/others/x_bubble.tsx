/** Auto-generated - Do not edit */
import React from 'react';

export interface XBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const XBubble = React.forwardRef<SVGSVGElement, XBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M8 4L12 8L16 4C19 1 23 5 20 8L16 12L20 16C23 19 19 23 16 20L12 16L8 20C5 23 1 19 4 16L8 12L4 8C1 5 5 1 8 4Z" />
    </svg>
  )
);
XBubble.displayName = "XBubble";
export const XBubbleMetadata = {
  id: "x_bubble",
  baseId: "x",
  variant: "bubble",
  name: "X",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default XBubble;
