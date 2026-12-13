/** Auto-generated - Do not edit */
import React from 'react';

export interface ArrowRightSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ArrowRightSharp = React.forwardRef<SVGSVGElement, ArrowRightSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M3 12H21M13 4L21 12L13 20" />
    </svg>
  )
);
ArrowRightSharp.displayName = "ArrowRightSharp";
export const ArrowRightSharpMetadata = {
  id: "arrow-right_sharp",
  baseId: "arrow-right",
  variant: "sharp",
  name: "Arrow Right",
  category: "arrows",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ArrowRightSharp;
