/** Auto-generated - Do not edit */
import React from 'react';

export interface SendStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const SendStencil = React.forwardRef<SVGSVGElement, SendStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M1 10L21 2L9 14ZM22 3L14 23L10 15Z" />
    </svg>
  )
);
SendStencil.displayName = "SendStencil";
export const SendStencilMetadata = {
  id: "send_stencil",
  baseId: "send",
  variant: "stencil",
  name: "Send",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default SendStencil;
