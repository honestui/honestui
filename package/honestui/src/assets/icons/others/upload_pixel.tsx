/** Auto-generated - Do not edit */
import React from 'react';

export interface UploadPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const UploadPixel = React.forwardRef<SVGSVGElement, UploadPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M10 2h4v2H10ZM8 4h8v2H8ZM6 6h2v2H6ZM10 6h4v2H10ZM16 6h2v2H16ZM4 8h2v2H4ZM10 8h4v2H10ZM18 8h2v2H18ZM10 10h4v2H10ZM10 12h4v2H10ZM10 14h4v2H10ZM2 16h2v2H2ZM20 16h2v2H20ZM2 18h2v2H2ZM20 18h2v2H20ZM2 20h20v2H2Z" />
    </svg>
  )
);
UploadPixel.displayName = "UploadPixel";
export const UploadPixelMetadata = {
  id: "upload_pixel",
  baseId: "upload",
  variant: "pixel",
  name: "Upload",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default UploadPixel;
