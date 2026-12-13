/** Auto-generated - Do not edit */
import React from 'react';

export interface UploadStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const UploadStencil = React.forwardRef<SVGSVGElement, UploadStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M9 11H15V17H9ZM5 9H19L12 2ZM2 16H6V19H18V16H22V22H2Z" />
    </svg>
  )
);
UploadStencil.displayName = "UploadStencil";
export const UploadStencilMetadata = {
  id: "upload_stencil",
  baseId: "upload",
  variant: "stencil",
  name: "Upload",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default UploadStencil;
