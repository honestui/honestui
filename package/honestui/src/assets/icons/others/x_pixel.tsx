/** Auto-generated - Do not edit */
import React from 'react';

export interface XPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const XPixel = React.forwardRef<SVGSVGElement, XPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M2 2h4v2H2ZM18 2h4v2H18ZM4 4h4v2H4ZM16 4h4v2H16ZM6 6h4v2H6ZM14 6h4v2H14ZM8 8h8v2H8ZM10 10h4v2H10ZM10 12h4v2H10ZM8 14h8v2H8ZM6 16h4v2H6ZM14 16h4v2H14ZM4 18h4v2H4ZM16 18h4v2H16ZM2 20h4v2H2ZM18 20h4v2H18Z" />
    </svg>
  )
);
XPixel.displayName = "XPixel";
export const XPixelMetadata = {
  id: "x_pixel",
  baseId: "x",
  variant: "pixel",
  name: "X",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default XPixel;
