/** Auto-generated - Do not edit */
import React from 'react';

export interface HeartDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const HeartDuotone = React.forwardRef<SVGSVGElement, HeartDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 21C9 18 2 14 2 9A5.5 5.5 0 0 1 12 6A5.5 5.5 0 0 1 22 9C22 14 15 18 12 21Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M6 9Q6 7 8 7" />
    </svg>
  )
);
HeartDuotone.displayName = "HeartDuotone";
export const HeartDuotoneMetadata = {
  id: "heart_duotone",
  baseId: "heart",
  variant: "duotone",
  name: "Heart",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default HeartDuotone;
