/** Auto-generated - Do not edit */
import React from 'react';

export interface ZapPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ZapPixel = React.forwardRef<SVGSVGElement, ZapPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M12 2h4v2H12ZM10 4h4v2H10ZM8 6h4v2H8ZM6 8h4v2H6ZM4 10h16v2H4ZM4 12h16v2H4ZM12 14h4v2H12ZM10 16h4v2H10ZM8 18h4v2H8ZM6 20h4v2H6Z" />
    </svg>
  )
);
ZapPixel.displayName = "ZapPixel";
export const ZapPixelMetadata = {
  id: "zap_pixel",
  baseId: "zap",
  variant: "pixel",
  name: "Zap",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ZapPixel;
