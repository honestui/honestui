/** Auto-generated - Do not edit */
import React from 'react';

export interface SendBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const SendBroken = React.forwardRef<SVGSVGElement, SendBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M8 8L21 3L15 20M12 18L10 14L2 10L4 9M10 14L15 9" />
    </svg>
  )
);
SendBroken.displayName = "SendBroken";
export const SendBrokenMetadata = {
  id: "send_broken",
  baseId: "send",
  variant: "broken",
  name: "Send",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default SendBroken;
