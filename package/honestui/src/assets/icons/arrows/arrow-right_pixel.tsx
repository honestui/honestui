/** Auto-generated - Do not edit */
import React from 'react';

export interface ArrowRightPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ArrowRightPixel = React.forwardRef<SVGSVGElement, ArrowRightPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M12 2h2v2H12ZM14 4h2v2H14ZM16 6h2v2H16ZM18 8h2v2H18ZM2 10h20v2H2ZM2 12h20v2H2ZM18 14h2v2H18ZM16 16h2v2H16ZM14 18h2v2H14ZM12 20h2v2H12Z" />
    </svg>
  )
);
ArrowRightPixel.displayName = "ArrowRightPixel";
export const ArrowRightPixelMetadata = {
  id: "arrow-right_pixel",
  baseId: "arrow-right",
  variant: "pixel",
  name: "Arrow Right",
  category: "arrows",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ArrowRightPixel;
