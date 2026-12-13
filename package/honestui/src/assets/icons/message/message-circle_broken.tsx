/** Auto-generated - Do not edit */
import React from 'react';

export interface MessageCircleBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const MessageCircleBroken = React.forwardRef<SVGSVGElement, MessageCircleBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 11A9 9 0 1 1 12 20M8 20L3 22L4 16M8 10H16M8 14H12" />
    </svg>
  )
);
MessageCircleBroken.displayName = "MessageCircleBroken";
export const MessageCircleBrokenMetadata = {
  id: "message-circle_broken",
  baseId: "message-circle",
  variant: "broken",
  name: "Message Circle",
  category: "message",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default MessageCircleBroken;
