/** Auto-generated - Do not edit */
import React from 'react';

export interface DownloadBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const DownloadBroken = React.forwardRef<SVGSVGElement, DownloadBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 2V6M6 9L12 15L18 9M3 16V19Q3 21 5 21H11M16 21H19Q21 21 21 19V16" />
    </svg>
  )
);
DownloadBroken.displayName = "DownloadBroken";
export const DownloadBrokenMetadata = {
  id: "download_broken",
  baseId: "download",
  variant: "broken",
  name: "Download",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default DownloadBroken;
