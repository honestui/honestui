/** Auto-generated - Do not edit */
import React from 'react';

export interface FunnelSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const FunnelSharp = React.forwardRef<SVGSVGElement, FunnelSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M2 3H22V5L14 13V21L10 19V13L2 5Z" />
    </svg>
  )
);
FunnelSharp.displayName = "FunnelSharp";
export const FunnelSharpMetadata = {
  id: "funnel_sharp",
  baseId: "funnel",
  variant: "sharp",
  name: "Funnel",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default FunnelSharp;
