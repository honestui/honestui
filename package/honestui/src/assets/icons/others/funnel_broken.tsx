/** Auto-generated - Do not edit */
import React from 'react';

export interface FunnelBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const FunnelBroken = React.forwardRef<SVGSVGElement, FunnelBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9 4H3L10 13V19L14 21V16M14 12L21 4H14" />
    </svg>
  )
);
FunnelBroken.displayName = "FunnelBroken";
export const FunnelBrokenMetadata = {
  id: "funnel_broken",
  baseId: "funnel",
  variant: "broken",
  name: "Funnel",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default FunnelBroken;
