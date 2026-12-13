/** Auto-generated - Do not edit */
import React from 'react';

export interface BellDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const BellDuotone = React.forwardRef<SVGSVGElement, BellDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 17Q6 14 6 9A6 6 0 0 1 18 9Q18 14 20 17Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M10 20Q12 23 14 20M12 2V3" />
    </svg>
  )
);
BellDuotone.displayName = "BellDuotone";
export const BellDuotoneMetadata = {
  id: "bell_duotone",
  baseId: "bell",
  variant: "duotone",
  name: "Bell",
  category: "notification",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default BellDuotone;
