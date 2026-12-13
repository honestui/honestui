/** Auto-generated - Do not edit */
import React from 'react';

export interface LockPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const LockPixel = React.forwardRef<SVGSVGElement, LockPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M8 2h8v2H8ZM6 4h2v2H6ZM16 4h2v2H16ZM6 6h2v2H6ZM16 6h2v2H16ZM6 8h2v2H6ZM16 8h2v2H16ZM2 10h20v2H2ZM2 12h2v2H2ZM20 12h2v2H20ZM2 14h2v2H2ZM10 14h4v2H10ZM20 14h2v2H20ZM2 16h2v2H2ZM10 16h4v2H10ZM20 16h2v2H20ZM2 18h2v2H2ZM20 18h2v2H20ZM2 20h20v2H2Z" />
    </svg>
  )
);
LockPixel.displayName = "LockPixel";
export const LockPixelMetadata = {
  id: "lock_pixel",
  baseId: "lock",
  variant: "pixel",
  name: "Lock",
  category: "security",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default LockPixel;
