/** Auto-generated - Do not edit */
import React from 'react';

export interface HousePixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const HousePixel = React.forwardRef<SVGSVGElement, HousePixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M10 2h4v2H10ZM8 4h2v2H8ZM14 4h2v2H14ZM6 6h2v2H6ZM16 6h2v2H16ZM4 8h2v2H4ZM18 8h2v2H18ZM2 10h2v2H2ZM20 10h2v2H20ZM4 12h2v2H4ZM18 12h2v2H18ZM4 14h2v2H4ZM10 14h4v2H10ZM18 14h2v2H18ZM4 16h2v2H4ZM10 16h4v2H10ZM18 16h2v2H18ZM4 18h2v2H4ZM10 18h4v2H10ZM18 18h2v2H18ZM4 20h6v2H4ZM14 20h6v2H14Z" />
    </svg>
  )
);
HousePixel.displayName = "HousePixel";
export const HousePixelMetadata = {
  id: "house_pixel",
  baseId: "house",
  variant: "pixel",
  name: "House",
  category: "building",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default HousePixel;
