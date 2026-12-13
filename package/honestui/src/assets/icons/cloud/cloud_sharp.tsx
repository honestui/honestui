/** Auto-generated - Do not edit */
import React from 'react';

export interface CloudSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const CloudSharp = React.forwardRef<SVGSVGElement, CloudSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M2 12L5 9H6L10 4H15L19 10L22 13V16L19 19H5L2 16Z" />
    </svg>
  )
);
CloudSharp.displayName = "CloudSharp";
export const CloudSharpMetadata = {
  id: "cloud_sharp",
  baseId: "cloud",
  variant: "sharp",
  name: "Cloud",
  category: "cloud",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default CloudSharp;
