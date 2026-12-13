/** Auto-generated - Do not edit */
import React from 'react';

export interface MessageCircleBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const MessageCircleBubble = React.forwardRef<SVGSVGElement, MessageCircleBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 16C-1 9 5 2 12 3C26 2 25 22 10 19Q1 25 4 16ZM6 10Q7 7 10 7" />
    </svg>
  )
);
MessageCircleBubble.displayName = "MessageCircleBubble";
export const MessageCircleBubbleMetadata = {
  id: "message-circle_bubble",
  baseId: "message-circle",
  variant: "bubble",
  name: "Message Circle",
  category: "message",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default MessageCircleBubble;
