/** Auto-generated - Do not edit */
import React from 'react';

export interface SendBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const SendBubble = React.forwardRef<SVGSVGElement, SendBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M5 8L17 3Q23 1 21 7L16 19Q13 25 10 15L5 13Q0 11 5 8ZM10 15L15 9" />
    </svg>
  )
);
SendBubble.displayName = "SendBubble";
export const SendBubbleMetadata = {
  id: "send_bubble",
  baseId: "send",
  variant: "bubble",
  name: "Send",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default SendBubble;
