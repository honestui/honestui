/** Auto-generated - Do not edit */
import React from 'react';

export interface UserPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const UserPixel = React.forwardRef<SVGSVGElement, UserPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M8 2h8v2H8ZM6 4h2v2H6ZM16 4h2v2H16ZM6 6h2v2H6ZM16 6h2v2H16ZM6 8h2v2H6ZM16 8h2v2H16ZM8 10h8v2H8ZM6 14h12v2H6ZM4 16h2v2H4ZM18 16h2v2H18ZM2 18h2v2H2ZM20 18h2v2H20ZM2 20h20v2H2Z" />
    </svg>
  )
);
UserPixel.displayName = "UserPixel";
export const UserPixelMetadata = {
  id: "user_pixel",
  baseId: "user",
  variant: "pixel",
  name: "User",
  category: "user",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default UserPixel;
