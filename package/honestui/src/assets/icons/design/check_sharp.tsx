/** Auto-generated - Do not edit */
import React from 'react';

export interface CheckSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const CheckSharp = React.forwardRef<SVGSVGElement, CheckSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M3 12L9 18L21 6" />
    </svg>
  )
);
CheckSharp.displayName = "CheckSharp";
export const CheckSharpMetadata = {
  id: "check_sharp",
  baseId: "check",
  variant: "sharp",
  name: "Check",
  category: "design",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default CheckSharp;
