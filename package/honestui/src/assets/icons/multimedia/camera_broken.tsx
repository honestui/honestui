/** Auto-generated - Do not edit */
import React from 'react';

export interface CameraBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const CameraBroken = React.forwardRef<SVGSVGElement, CameraBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M2 12V8Q2 6 4 6H7L9 3H15L17 6H20Q22 6 22 8V15M21 19Q20 20 18 20H5Q2 20 2 17M12 9A4 4 0 1 1 8 13" />
    </svg>
  )
);
CameraBroken.displayName = "CameraBroken";
export const CameraBrokenMetadata = {
  id: "camera_broken",
  baseId: "camera",
  variant: "broken",
  name: "Camera",
  category: "multimedia",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default CameraBroken;
