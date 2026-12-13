/** Auto-generated - Do not edit */
import React from 'react';

export interface ZapStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ZapStencil = React.forwardRef<SVGSVGElement, ZapStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M15 1L3 11H13ZM21 13H11L9 23Z" />
    </svg>
  )
);
ZapStencil.displayName = "ZapStencil";
export const ZapStencilMetadata = {
  id: "zap_stencil",
  baseId: "zap",
  variant: "stencil",
  name: "Zap",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ZapStencil;
