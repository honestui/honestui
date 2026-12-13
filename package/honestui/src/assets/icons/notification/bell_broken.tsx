/** Auto-generated - Do not edit */
import React from 'react';

export interface BellBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const BellBroken = React.forwardRef<SVGSVGElement, BellBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M6 9A6 6 0 0 1 18 9V12M19 15L21 17H3L6 13M10 20Q12 23 14 20" />
    </svg>
  )
);
BellBroken.displayName = "BellBroken";
export const BellBrokenMetadata = {
  id: "bell_broken",
  baseId: "bell",
  variant: "broken",
  name: "Bell",
  category: "notification",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default BellBroken;
