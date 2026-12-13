/** Auto-generated - Do not edit */
import React from 'react';

export interface MailDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const MailDuotone = React.forwardRef<SVGSVGElement, MailDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 6L12 13L21 6Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M5 5H19Q22 5 22 8V16Q22 19 19 19H5Q2 19 2 16V8Q2 5 5 5Z" />
    </svg>
  )
);
MailDuotone.displayName = "MailDuotone";
export const MailDuotoneMetadata = {
  id: "mail_duotone",
  baseId: "mail",
  variant: "duotone",
  name: "Mail",
  category: "mail",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default MailDuotone;
