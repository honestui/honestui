/** Auto-generated - Do not edit */
import React from 'react';

export interface TrashBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const TrashBubble = React.forwardRef<SVGSVGElement, TrashBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M5 9Q4 22 12 22Q20 22 19 9ZM5 5H19Q23 5 20 9H4Q1 5 5 5ZM9 5Q12 -1 15 5M9 13L10 17" />
    </svg>
  )
);
TrashBubble.displayName = "TrashBubble";
export const TrashBubbleMetadata = {
  id: "trash_bubble",
  baseId: "trash",
  variant: "bubble",
  name: "Trash",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default TrashBubble;
