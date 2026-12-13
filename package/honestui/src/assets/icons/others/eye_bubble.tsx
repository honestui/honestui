/** Auto-generated - Do not edit */
import React from 'react';

export interface EyeBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const EyeBubble = React.forwardRef<SVGSVGElement, EyeBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M2 12C2 2 22 2 22 12S2 22 2 12ZM16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12ZM11 11L11.5 10.5" />
    </svg>
  )
);
EyeBubble.displayName = "EyeBubble";
export const EyeBubbleMetadata = {
  id: "eye_bubble",
  baseId: "eye",
  variant: "bubble",
  name: "Eye",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default EyeBubble;
