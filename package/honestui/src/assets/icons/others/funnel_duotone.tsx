/** Auto-generated - Do not edit */
import React from 'react';

export interface FunnelDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const FunnelDuotone = React.forwardRef<SVGSVGElement, FunnelDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M2 4H22L14 13H10Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M2 4H22L14 13V21L10 19V13Z" />
    </svg>
  )
);
FunnelDuotone.displayName = "FunnelDuotone";
export const FunnelDuotoneMetadata = {
  id: "funnel_duotone",
  baseId: "funnel",
  variant: "duotone",
  name: "Funnel",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default FunnelDuotone;
