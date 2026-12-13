/** Auto-generated - Do not edit */
import React from 'react';

export interface MinusBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const MinusBroken = React.forwardRef<SVGSVGElement, MinusBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 12H12M17 12H21" />
    </svg>
  )
);
MinusBroken.displayName = "MinusBroken";
export const MinusBrokenMetadata = {
  id: "minus_broken",
  baseId: "minus",
  variant: "broken",
  name: "Minus",
  category: "math",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default MinusBroken;
