/** Auto-generated - Do not edit */
import React from 'react';

export interface HouseBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const HouseBroken = React.forwardRef<SVGSVGElement, HouseBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 13V10L12 3L16 6M20 9L21 10V21H15V14H9V21H4" />
    </svg>
  )
);
HouseBroken.displayName = "HouseBroken";
export const HouseBrokenMetadata = {
  id: "house_broken",
  baseId: "house",
  variant: "broken",
  name: "House",
  category: "building",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default HouseBroken;
