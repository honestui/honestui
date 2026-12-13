/** Auto-generated - Do not edit */
import React from 'react';

export interface LockSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const LockSharp = React.forwardRef<SVGSVGElement, LockSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M4 10H20V21H4ZM7 10V5L10 2H14L17 5V10M12 14V17" />
    </svg>
  )
);
LockSharp.displayName = "LockSharp";
export const LockSharpMetadata = {
  id: "lock_sharp",
  baseId: "lock",
  variant: "sharp",
  name: "Lock",
  category: "security",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default LockSharp;
