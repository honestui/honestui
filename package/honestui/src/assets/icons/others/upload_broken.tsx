/** Auto-generated - Do not edit */
import React from 'react';

export interface UploadBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const UploadBroken = React.forwardRef<SVGSVGElement, UploadBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 11V15M6 8L12 2L18 8M3 16V19Q3 21 5 21H11M16 21H19Q21 21 21 19V16" />
    </svg>
  )
);
UploadBroken.displayName = "UploadBroken";
export const UploadBrokenMetadata = {
  id: "upload_broken",
  baseId: "upload",
  variant: "broken",
  name: "Upload",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default UploadBroken;
