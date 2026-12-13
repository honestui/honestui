/** Auto-generated - Do not edit */
import React from 'react';

export interface FolderBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const FolderBubble = React.forwardRef<SVGSVGElement, FolderBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M2 10Q2 3 7 3Q10 3 12 6H16Q23 6 22 13Q22 21 16 21H8Q1 21 2 14ZM6 11Q12 9 18 10" />
    </svg>
  )
);
FolderBubble.displayName = "FolderBubble";
export const FolderBubbleMetadata = {
  id: "folder_bubble",
  baseId: "folder",
  variant: "bubble",
  name: "Folder",
  category: "folder",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default FolderBubble;
