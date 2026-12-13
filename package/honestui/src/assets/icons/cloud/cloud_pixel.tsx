/** Auto-generated - Do not edit */
import React from 'react';

export interface CloudPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const CloudPixel = React.forwardRef<SVGSVGElement, CloudPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M8 5h8v2H8ZM6 7h2v2H6ZM16 7h2v2H16ZM4 9h2v2H4ZM16 9h2v2H16ZM4 11h2v2H4ZM18 11h2v2H18ZM2 13h2v2H2ZM20 13h2v2H20ZM2 15h2v2H2ZM20 15h2v2H20ZM4 17h16v2H4Z" />
    </svg>
  )
);
CloudPixel.displayName = "CloudPixel";
export const CloudPixelMetadata = {
  id: "cloud_pixel",
  baseId: "cloud",
  variant: "pixel",
  name: "Cloud",
  category: "cloud",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default CloudPixel;
