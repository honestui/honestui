/** Auto-generated - Do not edit */
import React from 'react';

export interface MessageCirclePixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const MessageCirclePixel = React.forwardRef<SVGSVGElement, MessageCirclePixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M6 2h12v2H6ZM4 4h2v2H4ZM18 4h2v2H18ZM2 6h2v2H2ZM20 6h2v2H20ZM2 8h2v2H2ZM20 8h2v2H20ZM2 10h2v2H2ZM20 10h2v2H20ZM2 12h2v2H2ZM20 12h2v2H20ZM4 14h2v2H4ZM18 14h2v2H18ZM4 16h2v2H4ZM10 16h8v2H10ZM4 18h6v2H4ZM4 20h2v2H4Z" />
    </svg>
  )
);
MessageCirclePixel.displayName = "MessageCirclePixel";
export const MessageCirclePixelMetadata = {
  id: "message-circle_pixel",
  baseId: "message-circle",
  variant: "pixel",
  name: "Message Circle",
  category: "message",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default MessageCirclePixel;
