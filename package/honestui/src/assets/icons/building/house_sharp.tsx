/** Auto-generated - Do not edit */
import React from 'react';

export interface HouseSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const HouseSharp = React.forwardRef<SVGSVGElement, HouseSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M4 11L12 3L20 11H19V21H14V14H10V21H5V11Z" />
    </svg>
  )
);
HouseSharp.displayName = "HouseSharp";
export const HouseSharpMetadata = {
  id: "house_sharp",
  baseId: "house",
  variant: "sharp",
  name: "House",
  category: "building",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default HouseSharp;
