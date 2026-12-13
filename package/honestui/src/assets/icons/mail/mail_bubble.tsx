/** Auto-generated - Do not edit */
import React from 'react';

export interface MailBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const MailBubble = React.forwardRef<SVGSVGElement, MailBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M2 12Q1 4 8 4H16Q23 4 22 12Q23 20 16 20H8Q1 20 2 12ZM5 8Q12 17 19 8" />
    </svg>
  )
);
MailBubble.displayName = "MailBubble";
export const MailBubbleMetadata = {
  id: "mail_bubble",
  baseId: "mail",
  variant: "bubble",
  name: "Mail",
  category: "mail",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default MailBubble;
