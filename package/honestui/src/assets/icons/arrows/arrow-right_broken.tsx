/** Auto-generated - Do not edit */
import React from 'react';

export interface ArrowRightBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ArrowRightBroken = React.forwardRef<SVGSVGElement, ArrowRightBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 12H7M11 12H21L14 5M18 15L14 19" />
    </svg>
  )
);
ArrowRightBroken.displayName = "ArrowRightBroken";
export const ArrowRightBrokenMetadata = {
  id: "arrow-right_broken",
  baseId: "arrow-right",
  variant: "broken",
  name: "Arrow Right",
  category: "arrows",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ArrowRightBroken;
