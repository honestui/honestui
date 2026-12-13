/** Auto-generated - Do not edit */
import React from 'react';

export interface ArrowUpBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ArrowUpBroken = React.forwardRef<SVGSVGElement, ArrowUpBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <g transform="rotate(270 12 12)">
        <path d="M3 12H7M11 12H21L14 5M18 15L14 19" />
      </g>
    </svg>
  )
);
ArrowUpBroken.displayName = "ArrowUpBroken";
export const ArrowUpBrokenMetadata = {
  id: "arrow-up_broken",
  baseId: "arrow-up",
  variant: "broken",
  name: "Arrow Up",
  category: "arrows",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ArrowUpBroken;
