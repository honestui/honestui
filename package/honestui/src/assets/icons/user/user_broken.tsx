/** Auto-generated - Do not edit */
import React from 'react';

export interface UserBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const UserBroken = React.forwardRef<SVGSVGElement, UserBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M7 7A5 5 0 1 1 10 11.6M3 21Q3 15 11 15M16 15.5Q21 17 21 21H9" />
    </svg>
  )
);
UserBroken.displayName = "UserBroken";
export const UserBrokenMetadata = {
  id: "user_broken",
  baseId: "user",
  variant: "broken",
  name: "User",
  category: "user",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default UserBroken;
