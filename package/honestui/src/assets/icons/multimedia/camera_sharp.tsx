/** Auto-generated - Do not edit */
import React from 'react';

export interface CameraSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const CameraSharp = React.forwardRef<SVGSVGElement, CameraSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M2 6H7L9 3H15L17 6H22V20H2ZM8 11L10 9H14L16 11V15L14 17H10L8 15Z" />
    </svg>
  )
);
CameraSharp.displayName = "CameraSharp";
export const CameraSharpMetadata = {
  id: "camera_sharp",
  baseId: "camera",
  variant: "sharp",
  name: "Camera",
  category: "multimedia",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default CameraSharp;
