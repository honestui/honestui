/** Auto-generated - Do not edit */
import React from 'react';

export interface ArrowRightDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ArrowRightDuotone = React.forwardRef<SVGSVGElement, ArrowRightDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 4L21 12L12 20Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M3 12H12" />
    </svg>
  )
);
ArrowRightDuotone.displayName = "ArrowRightDuotone";
export const ArrowRightDuotoneMetadata = {
  id: "arrow-right_duotone",
  baseId: "arrow-right",
  variant: "duotone",
  name: "Arrow Right",
  category: "arrows",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ArrowRightDuotone;
