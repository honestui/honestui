/** Auto-generated - Do not edit */
import React from 'react';

export interface EyeSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const EyeSharp = React.forwardRef<SVGSVGElement, EyeSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M2 12L9 5H15L22 12L15 19H9ZM9 12L12 9L15 12L12 15Z" />
    </svg>
  )
);
EyeSharp.displayName = "EyeSharp";
export const EyeSharpMetadata = {
  id: "eye_sharp",
  baseId: "eye",
  variant: "sharp",
  name: "Eye",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default EyeSharp;
