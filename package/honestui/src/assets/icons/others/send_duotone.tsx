/** Auto-generated - Do not edit */
import React from 'react';

export interface SendDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const SendDuotone = React.forwardRef<SVGSVGElement, SendDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M2 10L22 2L10 14Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M22 2L14 22L10 14L2 10Z" />
    </svg>
  )
);
SendDuotone.displayName = "SendDuotone";
export const SendDuotoneMetadata = {
  id: "send_duotone",
  baseId: "send",
  variant: "duotone",
  name: "Send",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default SendDuotone;
