/** Auto-generated - Do not edit */
import React from 'react';

export interface SendSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const SendSharp = React.forwardRef<SVGSVGElement, SendSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M3 10L21 3L14 21L10 14ZM10 14L21 3" />
    </svg>
  )
);
SendSharp.displayName = "SendSharp";
export const SendSharpMetadata = {
  id: "send_sharp",
  baseId: "send",
  variant: "sharp",
  name: "Send",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default SendSharp;
