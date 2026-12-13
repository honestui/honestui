/** Auto-generated - Do not edit */
import React from 'react';

export interface HouseStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const HouseStencil = React.forwardRef<SVGSVGElement, HouseStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M1 11L12 2L23 11ZM4 13H20V22H15V16H9V22H4Z" />
    </svg>
  )
);
HouseStencil.displayName = "HouseStencil";
export const HouseStencilMetadata = {
  id: "house_stencil",
  baseId: "house",
  variant: "stencil",
  name: "House",
  category: "building",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default HouseStencil;
