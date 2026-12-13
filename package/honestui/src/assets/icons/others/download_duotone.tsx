/** Auto-generated - Do not edit */
import React from 'react';

export interface DownloadDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const DownloadDuotone = React.forwardRef<SVGSVGElement, DownloadDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 16H21V19Q21 21 19 21H5Q3 21 3 19Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M12 2V13M7 8L12 13L17 8" />
    </svg>
  )
);
DownloadDuotone.displayName = "DownloadDuotone";
export const DownloadDuotoneMetadata = {
  id: "download_duotone",
  baseId: "download",
  variant: "duotone",
  name: "Download",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default DownloadDuotone;
