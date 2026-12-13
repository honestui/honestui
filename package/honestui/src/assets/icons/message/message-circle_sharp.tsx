/** Auto-generated - Do not edit */
import React from 'react';

export interface MessageCircleSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const MessageCircleSharp = React.forwardRef<SVGSVGElement, MessageCircleSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M3 7L8 3H16L21 7V15L16 19H10L3 22L4 16Z" />
    </svg>
  )
);
MessageCircleSharp.displayName = "MessageCircleSharp";
export const MessageCircleSharpMetadata = {
  id: "message-circle_sharp",
  baseId: "message-circle",
  variant: "sharp",
  name: "Message Circle",
  category: "message",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default MessageCircleSharp;
