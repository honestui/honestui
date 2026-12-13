/** Auto-generated - Do not edit */
import React from 'react';

export interface HouseDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const HouseDuotone = React.forwardRef<SVGSVGElement, HouseDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M2 11L12 2L22 11Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M3 11L12 3L21 11V21H15V14H9V21H3Z" />
    </svg>
  )
);
HouseDuotone.displayName = "HouseDuotone";
export const HouseDuotoneMetadata = {
  id: "house_duotone",
  baseId: "house",
  variant: "duotone",
  name: "House",
  category: "building",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default HouseDuotone;
