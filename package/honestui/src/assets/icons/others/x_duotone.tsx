/** Auto-generated - Do not edit */
import React from 'react';

export interface XDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const XDuotone = React.forwardRef<SVGSVGElement, XDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M8 8L16 16M16 8L8 16" />
    </svg>
  )
);
XDuotone.displayName = "XDuotone";
export const XDuotoneMetadata = {
  id: "x_duotone",
  baseId: "x",
  variant: "duotone",
  name: "X",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default XDuotone;
