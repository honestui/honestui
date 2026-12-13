/** Auto-generated - Do not edit */
import React from 'react';

export interface MessageCircleDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const MessageCircleDuotone = React.forwardRef<SVGSVGElement, MessageCircleDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 16A9.5 9 0 1 1 9 20L3 22Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M8 10H16M8 14H13" />
    </svg>
  )
);
MessageCircleDuotone.displayName = "MessageCircleDuotone";
export const MessageCircleDuotoneMetadata = {
  id: "message-circle_duotone",
  baseId: "message-circle",
  variant: "duotone",
  name: "Message Circle",
  category: "message",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default MessageCircleDuotone;
