/** Auto-generated - Do not edit */
import React from 'react';

export interface CloudDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const CloudDuotone = React.forwardRef<SVGSVGElement, CloudDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M7 19C1 19 0 11 6 10C7 3 17 3 18 10C23 10 24 19 18 19Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M15 11Q17 9 19 10" />
    </svg>
  )
);
CloudDuotone.displayName = "CloudDuotone";
export const CloudDuotoneMetadata = {
  id: "cloud_duotone",
  baseId: "cloud",
  variant: "duotone",
  name: "Cloud",
  category: "cloud",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default CloudDuotone;
