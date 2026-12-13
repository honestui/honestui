/** Auto-generated - Do not edit */
import React from 'react';

export interface ArrowLeftSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ArrowLeftSharp = React.forwardRef<SVGSVGElement, ArrowLeftSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <g transform="rotate(180 12 12)">
        <path d="M3 12H21M13 4L21 12L13 20" />
      </g>
    </svg>
  )
);
ArrowLeftSharp.displayName = "ArrowLeftSharp";
export const ArrowLeftSharpMetadata = {
  id: "arrow-left_sharp",
  baseId: "arrow-left",
  variant: "sharp",
  name: "Arrow Left",
  category: "arrows",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ArrowLeftSharp;
