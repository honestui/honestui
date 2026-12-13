/** Auto-generated - Do not edit */
import React from 'react';

export interface ArrowUpDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ArrowUpDuotone = React.forwardRef<SVGSVGElement, ArrowUpDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <g transform="rotate(270 12 12)">
        <path d="M12 4L21 12L12 20Z" fill="currentColor" fillOpacity="0.25" />
        <path d="M3 12H12" />
      </g>
    </svg>
  )
);
ArrowUpDuotone.displayName = "ArrowUpDuotone";
export const ArrowUpDuotoneMetadata = {
  id: "arrow-up_duotone",
  baseId: "arrow-up",
  variant: "duotone",
  name: "Arrow Up",
  category: "arrows",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ArrowUpDuotone;
