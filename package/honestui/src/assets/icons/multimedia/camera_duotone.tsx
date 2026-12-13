/** Auto-generated - Do not edit */
import React from 'react';

export interface CameraDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const CameraDuotone = React.forwardRef<SVGSVGElement, CameraDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M4 6H7L9 3H15L17 6H20Q22 6 22 8V18Q22 20 20 20H4Q2 20 2 18V8Q2 6 4 6Z" />
    </svg>
  )
);
CameraDuotone.displayName = "CameraDuotone";
export const CameraDuotoneMetadata = {
  id: "camera_duotone",
  baseId: "camera",
  variant: "duotone",
  name: "Camera",
  category: "multimedia",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default CameraDuotone;
