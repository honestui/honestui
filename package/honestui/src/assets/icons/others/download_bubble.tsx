/** Auto-generated - Do not edit */
import React from 'react';

export interface DownloadBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const DownloadBubble = React.forwardRef<SVGSVGElement, DownloadBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9.5 7V5C9.5 1 14.5 1 14.5 5V7Q20 6 17 11L14 14Q12 16 10 14L7 11Q4 6 9.5 7ZM3 17Q2 22 8 21H16Q22 22 21 17" />
    </svg>
  )
);
DownloadBubble.displayName = "DownloadBubble";
export const DownloadBubbleMetadata = {
  id: "download_bubble",
  baseId: "download",
  variant: "bubble",
  name: "Download",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default DownloadBubble;
