/** Auto-generated - Do not edit */
import React from 'react';

export interface LockStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const LockStencil = React.forwardRef<SVGSVGElement, LockStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M5 9V8A7 7 0 0 1 19 8V9H15V8A3 3 0 0 0 9 8V9ZM3 11H11V14L9 16L11 18V22H3ZM21 11H13V14L15 16L13 18V22H21Z" />
    </svg>
  )
);
LockStencil.displayName = "LockStencil";
export const LockStencilMetadata = {
  id: "lock_stencil",
  baseId: "lock",
  variant: "stencil",
  name: "Lock",
  category: "security",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default LockStencil;
