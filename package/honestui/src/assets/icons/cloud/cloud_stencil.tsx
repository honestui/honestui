/** Auto-generated - Do not edit */
import React from 'react';

export interface CloudStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const CloudStencil = React.forwardRef<SVGSVGElement, CloudStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M11 4Q5 4 5 10C0 11 0 20 7 20H11ZM13 4Q18 5 18 10C24 10 24 20 18 20H13Z" />
    </svg>
  )
);
CloudStencil.displayName = "CloudStencil";
export const CloudStencilMetadata = {
  id: "cloud_stencil",
  baseId: "cloud",
  variant: "stencil",
  name: "Cloud",
  category: "cloud",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default CloudStencil;
