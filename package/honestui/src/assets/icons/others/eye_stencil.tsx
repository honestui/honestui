/** Auto-generated - Do not edit */
import React from 'react';

export interface EyeStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const EyeStencil = React.forwardRef<SVGSVGElement, EyeStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M1 11Q12 -5 23 11H19Q12 3 5 11ZM1 13Q12 29 23 13H19Q12 21 5 13ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12Z" />
    </svg>
  )
);
EyeStencil.displayName = "EyeStencil";
export const EyeStencilMetadata = {
  id: "eye_stencil",
  baseId: "eye",
  variant: "stencil",
  name: "Eye",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default EyeStencil;
