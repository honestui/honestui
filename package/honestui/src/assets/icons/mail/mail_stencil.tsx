/** Auto-generated - Do not edit */
import React from 'react';

export interface MailStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const MailStencil = React.forwardRef<SVGSVGElement, MailStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M3 4H21L12 11ZM2 6L10 13L2 19ZM22 6L14 13L22 19ZM5 20L12 14L19 20Z" />
    </svg>
  )
);
MailStencil.displayName = "MailStencil";
export const MailStencilMetadata = {
  id: "mail_stencil",
  baseId: "mail",
  variant: "stencil",
  name: "Mail",
  category: "mail",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default MailStencil;
