/** Auto-generated - Do not edit */
import React from 'react';

export interface StarDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const StarDuotone = React.forwardRef<SVGSVGElement, StarDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M12 2L12 12L18 22" />
    </svg>
  )
);
StarDuotone.displayName = "StarDuotone";
export const StarDuotoneMetadata = {
  id: "star_duotone",
  baseId: "star",
  variant: "duotone",
  name: "Star",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default StarDuotone;
