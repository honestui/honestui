/** Auto-generated - Do not edit */
import React from 'react';

export interface StarBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const StarBroken = React.forwardRef<SVGSVGElement, StarBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M8 9L2 10L7 15L6 21L12 18M16 20L18 21L17 15L22 10L15 9L12 2L10 6" />
    </svg>
  )
);
StarBroken.displayName = "StarBroken";
export const StarBrokenMetadata = {
  id: "star_broken",
  baseId: "star",
  variant: "broken",
  name: "Star",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default StarBroken;
