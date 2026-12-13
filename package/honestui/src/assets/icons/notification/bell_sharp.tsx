/** Auto-generated - Do not edit */
import React from 'react';

export interface BellSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const BellSharp = React.forwardRef<SVGSVGElement, BellSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M3 17L6 14V7L10 3H14L18 7V14L21 17ZM10 21H14" />
    </svg>
  )
);
BellSharp.displayName = "BellSharp";
export const BellSharpMetadata = {
  id: "bell_sharp",
  baseId: "bell",
  variant: "sharp",
  name: "Bell",
  category: "notification",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default BellSharp;
