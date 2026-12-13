/** Auto-generated - Do not edit */
import React from 'react';

export interface FunnelPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const FunnelPixel = React.forwardRef<SVGSVGElement, FunnelPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M2 2h20v2H2ZM2 4h2v2H2ZM20 4h2v2H20ZM4 6h2v2H4ZM18 6h2v2H18ZM6 8h2v2H6ZM16 8h2v2H16ZM8 10h2v2H8ZM14 10h2v2H14ZM10 12h4v2H10ZM10 14h4v2H10ZM10 16h4v2H10ZM10 18h4v2H10ZM12 20h2v2H12Z" />
    </svg>
  )
);
FunnelPixel.displayName = "FunnelPixel";
export const FunnelPixelMetadata = {
  id: "funnel_pixel",
  baseId: "funnel",
  variant: "pixel",
  name: "Funnel",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default FunnelPixel;
