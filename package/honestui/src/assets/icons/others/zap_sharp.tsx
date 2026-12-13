/** Auto-generated - Do not edit */
import React from 'react';

export interface ZapSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ZapSharp = React.forwardRef<SVGSVGElement, ZapSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M14 2L3 14H12L10 22L21 10H12Z" />
    </svg>
  )
);
ZapSharp.displayName = "ZapSharp";
export const ZapSharpMetadata = {
  id: "zap_sharp",
  baseId: "zap",
  variant: "sharp",
  name: "Zap",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ZapSharp;
