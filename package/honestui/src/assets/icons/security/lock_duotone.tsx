/** Auto-generated - Do not edit */
import React from 'react';

export interface LockDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const LockDuotone = React.forwardRef<SVGSVGElement, LockDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M6 10H18Q20 10 20 12V19Q20 21 18 21H6Q4 21 4 19V12Q4 10 6 10Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M7 10V7A5 5 0 0 1 17 7V10M12 14V17" />
    </svg>
  )
);
LockDuotone.displayName = "LockDuotone";
export const LockDuotoneMetadata = {
  id: "lock_duotone",
  baseId: "lock",
  variant: "duotone",
  name: "Lock",
  category: "security",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default LockDuotone;
