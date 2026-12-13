/** Auto-generated - Do not edit */
import React from 'react';

export interface DownloadSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const DownloadSharp = React.forwardRef<SVGSVGElement, DownloadSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M12 2V15M6 9L12 15L18 9M3 15V21H21V15" />
    </svg>
  )
);
DownloadSharp.displayName = "DownloadSharp";
export const DownloadSharpMetadata = {
  id: "download_sharp",
  baseId: "download",
  variant: "sharp",
  name: "Download",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default DownloadSharp;
