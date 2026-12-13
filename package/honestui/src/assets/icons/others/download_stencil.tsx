/** Auto-generated - Do not edit */
import React from 'react';

export interface DownloadStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const DownloadStencil = React.forwardRef<SVGSVGElement, DownloadStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M9 2H15V8H9ZM5 10H19L12 17ZM2 16H6V19H18V16H22V22H2Z" />
    </svg>
  )
);
DownloadStencil.displayName = "DownloadStencil";
export const DownloadStencilMetadata = {
  id: "download_stencil",
  baseId: "download",
  variant: "stencil",
  name: "Download",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default DownloadStencil;
