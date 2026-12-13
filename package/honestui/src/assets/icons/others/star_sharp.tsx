/** Auto-generated - Do not edit */
import React from 'react';

export interface StarSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const StarSharp = React.forwardRef<SVGSVGElement, StarSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M12 3L15 9H21L16 14L18 20L12 17L6 20L8 14L3 9H9Z" />
    </svg>
  )
);
StarSharp.displayName = "StarSharp";
export const StarSharpMetadata = {
  id: "star_sharp",
  baseId: "star",
  variant: "sharp",
  name: "Star",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default StarSharp;
