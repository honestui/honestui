/** Auto-generated - Do not edit */
import React from 'react';

export interface MessageCircleStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const MessageCircleStencil = React.forwardRef<SVGSVGElement, MessageCircleStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M11 2Q-1 4 4 16L2 22L11 18ZM13 2C25 2 25 19 13 19Z" />
    </svg>
  )
);
MessageCircleStencil.displayName = "MessageCircleStencil";
export const MessageCircleStencilMetadata = {
  id: "message-circle_stencil",
  baseId: "message-circle",
  variant: "stencil",
  name: "Message Circle",
  category: "message",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default MessageCircleStencil;
