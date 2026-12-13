/** Auto-generated - Do not edit */
import React from 'react';

export interface XStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const XStencil = React.forwardRef<SVGSVGElement, XStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M2 6L6 2L22 18L18 22ZM18 2L22 6L17 11L13 7ZM2 18L6 22L11 17L7 13Z" />
    </svg>
  )
);
XStencil.displayName = "XStencil";
export const XStencilMetadata = {
  id: "x_stencil",
  baseId: "x",
  variant: "stencil",
  name: "X",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default XStencil;
