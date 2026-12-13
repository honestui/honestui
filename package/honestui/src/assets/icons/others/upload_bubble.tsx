/** Auto-generated - Do not edit */
import React from 'react';

export interface UploadBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const UploadBubble = React.forwardRef<SVGSVGElement, UploadBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9.5 10V12C9.5 16 14.5 16 14.5 12V10Q20 11 17 6L14 3Q12 1 10 3L7 6Q4 11 9.5 10ZM3 17Q2 22 8 21H16Q22 22 21 17" />
    </svg>
  )
);
UploadBubble.displayName = "UploadBubble";
export const UploadBubbleMetadata = {
  id: "upload_bubble",
  baseId: "upload",
  variant: "bubble",
  name: "Upload",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default UploadBubble;
