/** Auto-generated - Do not edit */
import React from 'react';

export interface MailPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const MailPixel = React.forwardRef<SVGSVGElement, MailPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M2 4h20v2H2ZM2 6h2v2H2ZM20 6h2v2H20ZM2 8h4v2H2ZM18 8h4v2H18ZM2 10h2v2H2ZM6 10h2v2H6ZM16 10h2v2H16ZM20 10h2v2H20ZM2 12h2v2H2ZM8 12h8v2H8ZM20 12h2v2H20ZM2 14h2v2H2ZM20 14h2v2H20ZM2 16h2v2H2ZM20 16h2v2H20ZM2 18h20v2H2Z" />
    </svg>
  )
);
MailPixel.displayName = "MailPixel";
export const MailPixelMetadata = {
  id: "mail_pixel",
  baseId: "mail",
  variant: "pixel",
  name: "Mail",
  category: "mail",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default MailPixel;
