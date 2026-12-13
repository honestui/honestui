/** Auto-generated - Do not edit */
import React from 'react';

export interface ClockPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ClockPixel = React.forwardRef<SVGSVGElement, ClockPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M8 2h8v2H8ZM4 4h4v2H4ZM16 4h4v2H16ZM4 6h2v2H4ZM10 6h2v2H10ZM18 6h2v2H18ZM2 8h2v2H2ZM10 8h2v2H10ZM20 8h2v2H20ZM2 10h2v2H2ZM10 10h2v2H10ZM20 10h2v2H20ZM2 12h2v2H2ZM10 12h4v2H10ZM20 12h2v2H20ZM2 14h2v2H2ZM14 14h2v2H14ZM20 14h2v2H20ZM4 16h2v2H4ZM18 16h2v2H18ZM4 18h4v2H4ZM16 18h4v2H16ZM8 20h8v2H8Z" />
    </svg>
  )
);
ClockPixel.displayName = "ClockPixel";
export const ClockPixelMetadata = {
  id: "clock_pixel",
  baseId: "clock",
  variant: "pixel",
  name: "Clock",
  category: "clock",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ClockPixel;
