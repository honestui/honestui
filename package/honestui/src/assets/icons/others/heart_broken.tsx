/** Auto-generated - Do not edit */
import React from 'react';

export interface HeartBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const HeartBroken = React.forwardRef<SVGSVGElement, HeartBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 14Q2 11 2 9A5.5 5.5 0 0 1 12 6A5.5 5.5 0 0 1 21 6M22 10Q21 15 12 21L8 18" />
    </svg>
  )
);
HeartBroken.displayName = "HeartBroken";
export const HeartBrokenMetadata = {
  id: "heart_broken",
  baseId: "heart",
  variant: "broken",
  name: "Heart",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default HeartBroken;
