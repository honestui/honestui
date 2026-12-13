/** Auto-generated - Do not edit */
import React from 'react';

export interface FolderDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const FolderDuotone = React.forwardRef<SVGSVGElement, FolderDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M2 9H22V18Q22 20 20 20H4Q2 20 2 18Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M2 9V6Q2 4 4 4H9L12 7H20Q22 7 22 9" />
    </svg>
  )
);
FolderDuotone.displayName = "FolderDuotone";
export const FolderDuotoneMetadata = {
  id: "folder_duotone",
  baseId: "folder",
  variant: "duotone",
  name: "Folder",
  category: "folder",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default FolderDuotone;
