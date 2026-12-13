/** Auto-generated - Do not edit */
import React from 'react';

export interface UserSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const UserSharp = React.forwardRef<SVGSVGElement, UserSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M8 4L10 2H14L16 4V10L14 12H10L8 10ZM3 21V18L7 15H17L21 18V21Z" />
    </svg>
  )
);
UserSharp.displayName = "UserSharp";
export const UserSharpMetadata = {
  id: "user_sharp",
  baseId: "user",
  variant: "sharp",
  name: "User",
  category: "user",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default UserSharp;
