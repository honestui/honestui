/** Auto-generated - Do not edit */
import React from 'react';

export interface UserDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const UserDuotone = React.forwardRef<SVGSVGElement, UserDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M17 7A5 5 0 1 1 7 7A5 5 0 1 1 17 7Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M3 21C3 12 21 12 21 21Z" />
    </svg>
  )
);
UserDuotone.displayName = "UserDuotone";
export const UserDuotoneMetadata = {
  id: "user_duotone",
  baseId: "user",
  variant: "duotone",
  name: "User",
  category: "user",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default UserDuotone;
