/** Auto-generated - Do not edit */
import React from 'react';

export interface StarPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const StarPixel = React.forwardRef<SVGSVGElement, StarPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M10 2h4v2H10ZM10 4h4v2H10ZM8 6h2v2H8ZM14 6h2v2H14ZM2 8h6v2H2ZM16 8h6v2H16ZM2 10h2v2H2ZM20 10h2v2H20ZM4 12h4v2H4ZM16 12h4v2H16ZM6 14h2v2H6ZM16 14h2v2H16ZM6 16h2v2H6ZM10 16h4v2H10ZM16 16h2v2H16ZM4 18h2v2H4ZM8 18h2v2H8ZM14 18h2v2H14ZM18 18h2v2H18ZM4 20h4v2H4ZM16 20h4v2H16Z" />
    </svg>
  )
);
StarPixel.displayName = "StarPixel";
export const StarPixelMetadata = {
  id: "star_pixel",
  baseId: "star",
  variant: "pixel",
  name: "Star",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default StarPixel;
