/** Auto-generated - Do not edit */
import React from 'react';

export interface MinusSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const MinusSharp = React.forwardRef<SVGSVGElement, MinusSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M3 12H21" />
    </svg>
  )
);
MinusSharp.displayName = "MinusSharp";
export const MinusSharpMetadata = {
  id: "minus_sharp",
  baseId: "minus",
  variant: "sharp",
  name: "Minus",
  category: "math",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default MinusSharp;
