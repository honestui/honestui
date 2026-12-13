/** Auto-generated - Do not edit */
import React from 'react';

export interface XSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const XSharp = React.forwardRef<SVGSVGElement, XSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M4 4L20 20M20 4L4 20" />
    </svg>
  )
);
XSharp.displayName = "XSharp";
export const XSharpMetadata = {
  id: "x_sharp",
  baseId: "x",
  variant: "sharp",
  name: "X",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default XSharp;
