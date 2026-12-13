/** Auto-generated - Do not edit */
import React from 'react';

export interface FolderStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const FolderStencil = React.forwardRef<SVGSVGElement, FolderStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M2 3H10L13 6H22V9H2ZM2 11H22V21H2Z" />
    </svg>
  )
);
FolderStencil.displayName = "FolderStencil";
export const FolderStencilMetadata = {
  id: "folder_stencil",
  baseId: "folder",
  variant: "stencil",
  name: "Folder",
  category: "folder",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default FolderStencil;
