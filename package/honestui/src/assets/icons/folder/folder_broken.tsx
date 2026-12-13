/** Auto-generated - Do not edit */
import React from 'react';

export interface FolderBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const FolderBroken = React.forwardRef<SVGSVGElement, FolderBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M2 13V6Q2 4 4 4H9L12 7H20Q22 7 22 9V16M20 20H4Q2 20 2 18M7 11H16" />
    </svg>
  )
);
FolderBroken.displayName = "FolderBroken";
export const FolderBrokenMetadata = {
  id: "folder_broken",
  baseId: "folder",
  variant: "broken",
  name: "Folder",
  category: "folder",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default FolderBroken;
