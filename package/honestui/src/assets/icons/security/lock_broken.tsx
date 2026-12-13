/** Auto-generated - Do not edit */
import React from 'react';

export interface LockBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const LockBroken = React.forwardRef<SVGSVGElement, LockBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M7 7A5 5 0 0 1 17 7V10H6Q4 10 4 12V19Q4 21 6 21H12M17 21Q20 21 20 18V12M12 14V17" />
    </svg>
  )
);
LockBroken.displayName = "LockBroken";
export const LockBrokenMetadata = {
  id: "lock_broken",
  baseId: "lock",
  variant: "broken",
  name: "Lock",
  category: "security",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default LockBroken;
