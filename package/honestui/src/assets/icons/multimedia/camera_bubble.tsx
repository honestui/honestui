/** Auto-generated - Do not edit */
import React from 'react';

export interface CameraBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const CameraBubble = React.forwardRef<SVGSVGElement, CameraBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M2 13Q1 6 6 6C9 6 7 3 12 3S15 6 18 6Q23 6 22 13Q23 21 16 21H8Q1 21 2 13ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13ZM5 10L6 9" />
    </svg>
  )
);
CameraBubble.displayName = "CameraBubble";
export const CameraBubbleMetadata = {
  id: "camera_bubble",
  baseId: "camera",
  variant: "bubble",
  name: "Camera",
  category: "multimedia",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default CameraBubble;
