/** Auto-generated - Do not edit */
import React from 'react';

export interface HeartSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const HeartSharp = React.forwardRef<SVGSVGElement, HeartSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M2 7L6 3H9L12 6L15 3H18L22 7V11L12 21L2 11Z" />
    </svg>
  )
);
HeartSharp.displayName = "HeartSharp";
export const HeartSharpMetadata = {
  id: "heart_sharp",
  baseId: "heart",
  variant: "sharp",
  name: "Heart",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default HeartSharp;
