/** Auto-generated - Do not edit */
import React from 'react';

export interface UploadSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const UploadSharp = React.forwardRef<SVGSVGElement, UploadSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M12 15V2M6 8L12 2L18 8M3 15V21H21V15" />
    </svg>
  )
);
UploadSharp.displayName = "UploadSharp";
export const UploadSharpMetadata = {
  id: "upload_sharp",
  baseId: "upload",
  variant: "sharp",
  name: "Upload",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default UploadSharp;
