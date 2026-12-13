/** Auto-generated - Do not edit */
import React from 'react';

export interface ArrowUpSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ArrowUpSharp = React.forwardRef<SVGSVGElement, ArrowUpSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <g transform="rotate(270 12 12)">
        <path d="M3 12H21M13 4L21 12L13 20" />
      </g>
    </svg>
  )
);
ArrowUpSharp.displayName = "ArrowUpSharp";
export const ArrowUpSharpMetadata = {
  id: "arrow-up_sharp",
  baseId: "arrow-up",
  variant: "sharp",
  name: "Arrow Up",
  category: "arrows",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ArrowUpSharp;
