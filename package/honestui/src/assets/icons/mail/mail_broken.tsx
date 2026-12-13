/** Auto-generated - Do not edit */
import React from 'react';

export interface MailBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const MailBroken = React.forwardRef<SVGSVGElement, MailBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M8 5H19Q22 5 22 8V13M21 18Q20 19 18 19H5Q2 19 2 16V6L12 13L18 9" />
    </svg>
  )
);
MailBroken.displayName = "MailBroken";
export const MailBrokenMetadata = {
  id: "mail_broken",
  baseId: "mail",
  variant: "broken",
  name: "Mail",
  category: "mail",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default MailBroken;
