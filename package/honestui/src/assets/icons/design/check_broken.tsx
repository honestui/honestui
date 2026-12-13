/** Auto-generated - Do not edit */
import React from 'react';

export interface CheckBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const CheckBroken = React.forwardRef<SVGSVGElement, CheckBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 12L9 18L12 15M15 12L21 6" />
    </svg>
  )
);
CheckBroken.displayName = "CheckBroken";
export const CheckBrokenMetadata = {
  id: "check_broken",
  baseId: "check",
  variant: "broken",
  name: "Check",
  category: "design",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default CheckBroken;
