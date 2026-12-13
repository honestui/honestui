/** Auto-generated - Do not edit */
import React from 'react';

export interface ZapDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ZapDuotone = React.forwardRef<SVGSVGElement, ZapDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M14 2L3 14H12L10 22L21 10H12Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M3 14L12 10" />
    </svg>
  )
);
ZapDuotone.displayName = "ZapDuotone";
export const ZapDuotoneMetadata = {
  id: "zap_duotone",
  baseId: "zap",
  variant: "duotone",
  name: "Zap",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ZapDuotone;
