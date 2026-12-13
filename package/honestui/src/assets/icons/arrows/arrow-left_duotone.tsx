/** Auto-generated - Do not edit */
import React from 'react';

export interface ArrowLeftDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ArrowLeftDuotone = React.forwardRef<SVGSVGElement, ArrowLeftDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <g transform="rotate(180 12 12)">
        <path d="M12 4L21 12L12 20Z" fill="currentColor" fillOpacity="0.25" />
        <path d="M3 12H12" />
      </g>
    </svg>
  )
);
ArrowLeftDuotone.displayName = "ArrowLeftDuotone";
export const ArrowLeftDuotoneMetadata = {
  id: "arrow-left_duotone",
  baseId: "arrow-left",
  variant: "duotone",
  name: "Arrow Left",
  category: "arrows",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ArrowLeftDuotone;
