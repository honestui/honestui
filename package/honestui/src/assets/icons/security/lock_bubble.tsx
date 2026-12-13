/** Auto-generated - Do not edit */
import React from 'react';

export interface LockBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const LockBubble = React.forwardRef<SVGSVGElement, LockBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 15Q3 9 9 9H15Q21 9 21 15Q21 22 15 22H9Q3 22 3 15ZM7 9C6 0 18 0 17 9M12 14V17M6 14L7 13" />
    </svg>
  )
);
LockBubble.displayName = "LockBubble";
export const LockBubbleMetadata = {
  id: "lock_bubble",
  baseId: "lock",
  variant: "bubble",
  name: "Lock",
  category: "security",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default LockBubble;
