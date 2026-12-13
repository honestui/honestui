/** Auto-generated - Do not edit */
import React from 'react';

export interface PlusSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const PlusSharp = React.forwardRef<SVGSVGElement, PlusSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M3 12H21M12 3V21" />
    </svg>
  )
);
PlusSharp.displayName = "PlusSharp";
export const PlusSharpMetadata = {
  id: "plus_sharp",
  baseId: "plus",
  variant: "sharp",
  name: "Plus",
  category: "math",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default PlusSharp;
