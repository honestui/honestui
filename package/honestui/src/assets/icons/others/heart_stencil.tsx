/** Auto-generated - Do not edit */
import React from 'react';

export interface HeartStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const HeartStencil = React.forwardRef<SVGSVGElement, HeartStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M11 5C6 0 1 5 2 10Q2 14 11 21ZM13 5C18 0 23 5 22 10Q22 14 13 21Z" />
    </svg>
  )
);
HeartStencil.displayName = "HeartStencil";
export const HeartStencilMetadata = {
  id: "heart_stencil",
  baseId: "heart",
  variant: "stencil",
  name: "Heart",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default HeartStencil;
