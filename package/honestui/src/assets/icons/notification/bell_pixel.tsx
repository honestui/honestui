/** Auto-generated - Do not edit */
import React from 'react';

export interface BellPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const BellPixel = React.forwardRef<SVGSVGElement, BellPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M10 2h4v2H10ZM8 4h8v2H8ZM6 6h2v2H6ZM16 6h2v2H16ZM4 8h2v2H4ZM18 8h2v2H18ZM4 10h2v2H4ZM18 10h2v2H18ZM4 12h2v2H4ZM18 12h2v2H18ZM4 14h2v2H4ZM18 14h2v2H18ZM2 16h2v2H2ZM20 16h2v2H20ZM2 18h20v2H2ZM10 20h4v2H10Z" />
    </svg>
  )
);
BellPixel.displayName = "BellPixel";
export const BellPixelMetadata = {
  id: "bell_pixel",
  baseId: "bell",
  variant: "pixel",
  name: "Bell",
  category: "notification",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default BellPixel;
