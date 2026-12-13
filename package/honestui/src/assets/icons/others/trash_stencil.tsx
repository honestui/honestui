/** Auto-generated - Do not edit */
import React from 'react';

export interface TrashStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const TrashStencil = React.forwardRef<SVGSVGElement, TrashStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M2 4H9V2H15V4H22V8H2ZM5 10H11V22H6ZM13 10H19L18 22H13Z" />
    </svg>
  )
);
TrashStencil.displayName = "TrashStencil";
export const TrashStencilMetadata = {
  id: "trash_stencil",
  baseId: "trash",
  variant: "stencil",
  name: "Trash",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default TrashStencil;
