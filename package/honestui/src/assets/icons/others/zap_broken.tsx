/** Auto-generated - Do not edit */
import React from 'react';

export interface ZapBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ZapBroken = React.forwardRef<SVGSVGElement, ZapBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M13 6L14 2L3 14H12L10 22L21 10H16" />
    </svg>
  )
);
ZapBroken.displayName = "ZapBroken";
export const ZapBrokenMetadata = {
  id: "zap_broken",
  baseId: "zap",
  variant: "broken",
  name: "Zap",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ZapBroken;
