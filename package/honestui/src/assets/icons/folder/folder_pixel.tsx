/** Auto-generated - Do not edit */
import React from 'react';

export interface FolderPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const FolderPixel = React.forwardRef<SVGSVGElement, FolderPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M2 3h10v2H2ZM2 5h2v2H2ZM12 5h10v2H12ZM2 7h2v2H2ZM20 7h2v2H20ZM2 9h20v2H2ZM2 11h2v2H2ZM20 11h2v2H20ZM2 13h2v2H2ZM20 13h2v2H20ZM2 15h2v2H2ZM20 15h2v2H20ZM2 17h2v2H2ZM20 17h2v2H20ZM2 19h20v2H2Z" />
    </svg>
  )
);
FolderPixel.displayName = "FolderPixel";
export const FolderPixelMetadata = {
  id: "folder_pixel",
  baseId: "folder",
  variant: "pixel",
  name: "Folder",
  category: "folder",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default FolderPixel;
