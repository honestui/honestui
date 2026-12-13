/** Auto-generated - Do not edit */
import React from 'react';

export interface CheckPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const CheckPixel = React.forwardRef<SVGSVGElement, CheckPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M20 4h2v2H20ZM18 6h4v2H18ZM16 8h4v2H16ZM14 10h4v2H14ZM2 12h2v2H2ZM12 12h4v2H12ZM2 14h4v2H2ZM10 14h4v2H10ZM4 16h8v2H4ZM6 18h4v2H6Z" />
    </svg>
  )
);
CheckPixel.displayName = "CheckPixel";
export const CheckPixelMetadata = {
  id: "check_pixel",
  baseId: "check",
  variant: "pixel",
  name: "Check",
  category: "design",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default CheckPixel;
