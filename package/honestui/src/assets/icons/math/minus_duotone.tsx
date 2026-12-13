/** Auto-generated - Do not edit */
import React from 'react';

export interface MinusDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const MinusDuotone = React.forwardRef<SVGSVGElement, MinusDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M6 12H18" />
    </svg>
  )
);
MinusDuotone.displayName = "MinusDuotone";
export const MinusDuotoneMetadata = {
  id: "minus_duotone",
  baseId: "minus",
  variant: "duotone",
  name: "Minus",
  category: "math",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default MinusDuotone;
