/** Auto-generated - Do not edit */
import React from 'react';

export interface StarStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const StarStencil = React.forwardRef<SVGSVGElement, StarStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M12 2L15 8H9ZM1 10H11V17L5 21L7 15ZM23 10H13V17L19 21L17 15Z" />
    </svg>
  )
);
StarStencil.displayName = "StarStencil";
export const StarStencilMetadata = {
  id: "star_stencil",
  baseId: "star",
  variant: "stencil",
  name: "Star",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default StarStencil;
