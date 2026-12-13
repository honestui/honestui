/** Auto-generated - Do not edit */
import React from 'react';

export interface CheckStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const CheckStencil = React.forwardRef<SVGSVGElement, CheckStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M2 13L5 10L12 17L9 20ZM10.5 12.5L19 4L22 7L13.5 15.5Z" />
    </svg>
  )
);
CheckStencil.displayName = "CheckStencil";
export const CheckStencilMetadata = {
  id: "check_stencil",
  baseId: "check",
  variant: "stencil",
  name: "Check",
  category: "design",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default CheckStencil;
