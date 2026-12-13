/** Auto-generated - Do not edit */
import React from 'react';

export interface EyeDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const EyeDuotone = React.forwardRef<SVGSVGElement, EyeDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M2 12Q12 -4 22 12Q12 28 2 12Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12Z" />
    </svg>
  )
);
EyeDuotone.displayName = "EyeDuotone";
export const EyeDuotoneMetadata = {
  id: "eye_duotone",
  baseId: "eye",
  variant: "duotone",
  name: "Eye",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default EyeDuotone;
