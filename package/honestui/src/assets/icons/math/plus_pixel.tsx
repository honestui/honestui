/** Auto-generated - Do not edit */
import React from 'react';

export interface PlusPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const PlusPixel = React.forwardRef<SVGSVGElement, PlusPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M10 2h4v2H10ZM10 4h4v2H10ZM10 6h4v2H10ZM10 8h4v2H10ZM2 10h20v2H2ZM2 12h20v2H2ZM10 14h4v2H10ZM10 16h4v2H10ZM10 18h4v2H10ZM10 20h4v2H10Z" />
    </svg>
  )
);
PlusPixel.displayName = "PlusPixel";
export const PlusPixelMetadata = {
  id: "plus_pixel",
  baseId: "plus",
  variant: "pixel",
  name: "Plus",
  category: "math",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default PlusPixel;
