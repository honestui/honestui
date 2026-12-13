/** Auto-generated - Do not edit */
import React from 'react';

export interface EyePixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const EyePixel = React.forwardRef<SVGSVGElement, EyePixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M8 6h8v2H8ZM4 8h4v2H4ZM16 8h4v2H16ZM2 10h2v2H2ZM10 10h4v2H10ZM20 10h2v2H20ZM2 12h2v2H2ZM10 12h4v2H10ZM20 12h2v2H20ZM4 14h4v2H4ZM16 14h4v2H16ZM8 16h8v2H8Z" />
    </svg>
  )
);
EyePixel.displayName = "EyePixel";
export const EyePixelMetadata = {
  id: "eye_pixel",
  baseId: "eye",
  variant: "pixel",
  name: "Eye",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default EyePixel;
