/** Auto-generated - Do not edit */
import React from 'react';

export interface MinusPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const MinusPixel = React.forwardRef<SVGSVGElement, MinusPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M2 10h20v2H2ZM2 12h20v2H2Z" />
    </svg>
  )
);
MinusPixel.displayName = "MinusPixel";
export const MinusPixelMetadata = {
  id: "minus_pixel",
  baseId: "minus",
  variant: "pixel",
  name: "Minus",
  category: "math",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default MinusPixel;
