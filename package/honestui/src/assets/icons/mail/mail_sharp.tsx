/** Auto-generated - Do not edit */
import React from 'react';

export interface MailSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const MailSharp = React.forwardRef<SVGSVGElement, MailSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M2 5H22V19H2ZM2 5L12 13L22 5" />
    </svg>
  )
);
MailSharp.displayName = "MailSharp";
export const MailSharpMetadata = {
  id: "mail_sharp",
  baseId: "mail",
  variant: "sharp",
  name: "Mail",
  category: "mail",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default MailSharp;
