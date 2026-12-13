/** Auto-generated - Do not edit */
import React from 'react';

export interface FolderSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const FolderSharp = React.forwardRef<SVGSVGElement, FolderSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M2 4H10L13 7H22V20H2ZM2 10H22" />
    </svg>
  )
);
FolderSharp.displayName = "FolderSharp";
export const FolderSharpMetadata = {
  id: "folder_sharp",
  baseId: "folder",
  variant: "sharp",
  name: "Folder",
  category: "folder",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default FolderSharp;
