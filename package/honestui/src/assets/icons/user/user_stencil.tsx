/** Auto-generated - Do not edit */
import React from 'react';

export interface UserStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const UserStencil = React.forwardRef<SVGSVGElement, UserStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M17 7A5 5 0 1 1 7 7A5 5 0 1 1 17 7ZM3 22Q2 15 11 14V22ZM21 22Q22 15 13 14V22Z" />
    </svg>
  )
);
UserStencil.displayName = "UserStencil";
export const UserStencilMetadata = {
  id: "user_stencil",
  baseId: "user",
  variant: "stencil",
  name: "User",
  category: "user",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default UserStencil;
