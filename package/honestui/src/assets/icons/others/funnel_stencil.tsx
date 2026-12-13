/** Auto-generated - Do not edit */
import React from 'react';

export interface FunnelStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const FunnelStencil = React.forwardRef<SVGSVGElement, FunnelStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M2 3H11V12L2 6ZM22 3H13V12L22 6ZM10 14H14V22L10 20Z" />
    </svg>
  )
);
FunnelStencil.displayName = "FunnelStencil";
export const FunnelStencilMetadata = {
  id: "funnel_stencil",
  baseId: "funnel",
  variant: "stencil",
  name: "Funnel",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default FunnelStencil;
