/** Auto-generated - Do not edit */
import React from 'react';

export interface HeartPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const HeartPixel = React.forwardRef<SVGSVGElement, HeartPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M4 3h6v2H4ZM14 3h6v2H14ZM2 5h2v2H2ZM10 5h4v2H10ZM20 5h2v2H20ZM2 7h2v2H2ZM20 7h2v2H20ZM2 9h2v2H2ZM20 9h2v2H20ZM2 11h2v2H2ZM20 11h2v2H20ZM4 13h2v2H4ZM18 13h2v2H18ZM6 15h2v2H6ZM16 15h2v2H16ZM8 17h2v2H8ZM14 17h2v2H14ZM10 19h4v2H10Z" />
    </svg>
  )
);
HeartPixel.displayName = "HeartPixel";
export const HeartPixelMetadata = {
  id: "heart_pixel",
  baseId: "heart",
  variant: "pixel",
  name: "Heart",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default HeartPixel;
