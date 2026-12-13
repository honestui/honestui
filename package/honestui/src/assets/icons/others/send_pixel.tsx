/** Auto-generated - Do not edit */
import React from 'react';

export interface SendPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const SendPixel = React.forwardRef<SVGSVGElement, SendPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M18 2H22V6H20V4H18ZM14 4H18V6H14ZM10 6H14V8H10ZM6 8H10V10H6ZM2 10H6V12H2ZM6 12H10V14H6ZM10 14H12V18H10ZM12 18H14V22H12ZM14 14H16V18H14ZM16 10H18V14H16ZM18 6H20V10H18ZM10 12H12V14H10ZM12 10H14V12H12ZM14 8H16V10H14Z" />
    </svg>
  )
);
SendPixel.displayName = "SendPixel";
export const SendPixelMetadata = {
  id: "send_pixel",
  baseId: "send",
  variant: "pixel",
  name: "Send",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default SendPixel;
