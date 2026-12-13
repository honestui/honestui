/** Auto-generated - Do not edit */
import React from 'react';

export interface DownloadPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const DownloadPixel = React.forwardRef<SVGSVGElement, DownloadPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M10 2h4v2H10ZM10 4h4v2H10ZM10 6h4v2H10ZM4 8h2v2H4ZM10 8h4v2H10ZM18 8h2v2H18ZM6 10h2v2H6ZM10 10h4v2H10ZM16 10h2v2H16ZM8 12h8v2H8ZM10 14h4v2H10ZM2 16h2v2H2ZM20 16h2v2H20ZM2 18h2v2H2ZM20 18h2v2H20ZM2 20h20v2H2Z" />
    </svg>
  )
);
DownloadPixel.displayName = "DownloadPixel";
export const DownloadPixelMetadata = {
  id: "download_pixel",
  baseId: "download",
  variant: "pixel",
  name: "Download",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default DownloadPixel;
