/** Auto-generated - Do not edit */
import React from 'react';

export interface UserBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const UserBubble = React.forwardRef<SVGSVGElement, UserBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M18 7C18 14 6 14 6 7S18 0 18 7ZM3 19C3 12 21 12 21 19Q21 22 12 22T3 19ZM9 7L10 5.5" />
    </svg>
  )
);
UserBubble.displayName = "UserBubble";
export const UserBubbleMetadata = {
  id: "user_bubble",
  baseId: "user",
  variant: "bubble",
  name: "User",
  category: "user",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default UserBubble;
