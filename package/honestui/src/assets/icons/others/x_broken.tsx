/** Auto-generated - Do not edit */
import React from 'react';

export interface XBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const XBroken = React.forwardRef<SVGSVGElement, XBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 4L20 20M20 4L15 9M9 15L4 20" />
    </svg>
  )
);
XBroken.displayName = "XBroken";
export const XBrokenMetadata = {
  id: "x_broken",
  baseId: "x",
  variant: "broken",
  name: "X",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default XBroken;
