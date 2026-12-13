/** Auto-generated - Do not edit */
import React from 'react';

export interface CameraStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const CameraStencil = React.forwardRef<SVGSVGElement, CameraStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M2 6H7L9 3H15L17 6H22V12H18A6 6 0 0 0 6 12H2ZM2 14H6A6 6 0 0 0 18 14H22V21H2ZM15 13A3 3 0 1 1 9 13A3 3 0 1 1 15 13Z" />
    </svg>
  )
);
CameraStencil.displayName = "CameraStencil";
export const CameraStencilMetadata = {
  id: "camera_stencil",
  baseId: "camera",
  variant: "stencil",
  name: "Camera",
  category: "multimedia",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default CameraStencil;
