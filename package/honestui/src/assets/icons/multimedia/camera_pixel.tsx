/** Auto-generated - Do not edit */
import React from 'react';

export interface CameraPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const CameraPixel = React.forwardRef<SVGSVGElement, CameraPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M8 3h8v2H8ZM6 5h2v2H6ZM16 5h2v2H16ZM2 7h6v2H2ZM16 7h6v2H16ZM2 9h2v2H2ZM10 9h4v2H10ZM20 9h2v2H20ZM2 11h2v2H2ZM8 11h2v2H8ZM14 11h2v2H14ZM20 11h2v2H20ZM2 13h2v2H2ZM8 13h2v2H8ZM14 13h2v2H14ZM20 13h2v2H20ZM2 15h2v2H2ZM10 15h4v2H10ZM20 15h2v2H20ZM2 17h2v2H2ZM20 17h2v2H20ZM2 19h20v2H2Z" />
    </svg>
  )
);
CameraPixel.displayName = "CameraPixel";
export const CameraPixelMetadata = {
  id: "camera_pixel",
  baseId: "camera",
  variant: "pixel",
  name: "Camera",
  category: "multimedia",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default CameraPixel;
